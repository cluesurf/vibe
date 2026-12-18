/-
Dump, for every constant in target project root namespaces (default: `Vibe`, `Work`), its kind,
module, declaration ranges, flags, and the constants its type (`typeDeps`) and body-only value
(`bodyDeps`) refer to.

Run via a scratch wrapper that prepends `import Lean` and `import <TargetModule>`, with:
  VIBE_EXTRACT_OUT=<path.jsonl> VIBE_EXTRACT_ROOTS=Vibe,Work lake env lean <wrapper.lean>

Output: JSON Lines (NDJSON).
- One object per project constant:
    {"id":n,"module":"...","kind":"thm|def|ind|ctor|rec|opaque|axiom|quot","typeDeps":[...],"bodyDeps":[...],...}
- Trailing summary objects:
    {"external":[[id,kind,moduleIndex],...]}
    {"names":[...]}
    {"modules":[...]}
-/

open Lean Elab Command

namespace VibeExtract

structure ExtractState where
  ids : Std.HashMap Name Nat := {}
  names : Array Name := #[]

abbrev ExtractM := StateT ExtractState CommandElabM

def idOf (name : Name) : ExtractM Nat := do
  match (← get).ids[name]? with
  | some index => pure index
  | none =>
    let index := (← get).names.size
    modify fun state => {
      ids := state.ids.insert name index
      names := state.names.push name
    }
    pure index

def kindOf (constantInfo : ConstantInfo) : String :=
  match constantInfo with
  | .axiomInfo _ => "axiom"
  | .defnInfo _ => "def"
  | .thmInfo _ => "thm"
  | .opaqueInfo _ => "opaque"
  | .quotInfo _ => "quot"
  | .inductInfo _ => "ind"
  | .ctorInfo _ => "ctor"
  | .recInfo _ => "rec"

def rangeToJson (range : DeclarationRange) : Json :=
  Json.arr #[range.pos.line, range.pos.column, range.endPos.line, range.endPos.column]

def parseProjectRoots (raw : String) : List Name :=
  (raw.splitOn ",").filterMap fun part =>
    let cleaned := part.trimAscii.toString
    if cleaned.isEmpty then none else some cleaned.toName

def run : ExtractM Unit := do
  let outputPath ← (·.getD "extract.jsonl") <$> (IO.getEnv "VIBE_EXTRACT_OUT" : IO _)
  let rootsSpec ← (·.getD "Vibe,Work") <$> (IO.getEnv "VIBE_EXTRACT_ROOTS" : IO _)
  let projectRoots := parseProjectRoots rootsSpec
  let handle ← IO.FS.Handle.mk outputPath .write
  let env ← getEnv
  let moduleNames := env.header.moduleNames
  let mut count := 0
  for (name, constantInfo) in env.constants.map₁.toList do
    let some moduleIndex := env.getModuleIdxFor? name | continue
    let modName := moduleNames[moduleIndex.toNat]!
    unless projectRoots.contains modName.getRoot do continue
    let typeSet := constantInfo.type.getUsedConstantsAsSet
    let allSet := constantInfo.getUsedConstantsAsSet
    let mut typeDeps : Array Nat := #[]
    for dep in typeSet.toArray do
      typeDeps := typeDeps.push (← idOf dep)
    let mut bodyDeps : Array Nat := #[]
    for dep in allSet.toArray do
      unless typeSet.contains dep do
        bodyDeps := bodyDeps.push (← idOf dep)
    let rangeOpt :=
      declRangeExt.find? (level := .exported) env name <|>
      declRangeExt.find? (level := .server) env name
    let mut obj : Json := Json.mkObj [
      ("id", toJson (← idOf name)),
      ("module", toJson (toString modName)),
      ("kind", toJson (kindOf constantInfo)),
      ("typeDeps", Json.arr (typeDeps.map toJson)),
      ("bodyDeps", Json.arr (bodyDeps.map toJson))
    ]
    if let some declRanges := rangeOpt then
      obj := obj.setObjVal! "range" (rangeToJson declRanges.range)
        |>.setObjVal! "selectionRange" (rangeToJson declRanges.selectionRange)
    let mut flags : Array String := #[]
    if (← liftM (m := CommandElabM) <| liftCoreM <| Meta.isInstance name) then
      flags := flags.push "instance"
    if isPrivateName name then flags := flags.push "private"
    if isNoncomputable env name then flags := flags.push "noncomputable"
    if isClass env name then flags := flags.push "class"
    if isStructure env name then flags := flags.push "structure"
    if (getReducibilityStatusCore env name) == .reducible then flags := flags.push "reducible"
    if (getReducibilityStatusCore env name) == .irreducible then flags := flags.push "irreducible"
    if isProtected env name then flags := flags.push "protected"
    if name.isInternalDetail then flags := flags.push "internal"
    if isAuxRecursor env name || isNoConfusion env name then flags := flags.push "auxrec"
    if constantInfo.isUnsafe then flags := flags.push "unsafe"
    unless flags.isEmpty do
      obj := obj.setObjVal! "flags" (toJson flags)
    if let some structInfo := getStructureInfo? env name then
      obj := obj.setObjVal! "fields" (toJson (structInfo.fieldNames.map toString))
    if let .inductInfo indVal := constantInfo then
      obj := obj.setObjVal! "constructors" (toJson (indVal.ctors.map toString))
    if let some projInfo := env.getProjectionFnInfo? name then
      obj := obj.setObjVal! "projection" (toJson (toString projInfo.ctorName))
    handle.putStrLn obj.compress
    count := count + 1
  let mut external : Array Json := #[]
  let names := (← get).names
  for index in [0:names.size] do
    let name := names[index]!
    let some moduleIndex := env.getModuleIdxFor? name | continue
    if projectRoots.contains (moduleNames[moduleIndex.toNat]!).getRoot then continue
    let some constantInfo := env.find? name | continue
    external := external.push (Json.arr #[toJson index, toJson (kindOf constantInfo), toJson moduleIndex.toNat])
  handle.putStrLn (Json.mkObj [("external", Json.arr external)]).compress
  handle.putStrLn (Json.mkObj [("names", toJson (names.map toString))]).compress
  handle.putStrLn (Json.mkObj [("modules", toJson (moduleNames.map toString))]).compress
  handle.flush
  IO.println s!"extracted {count} constants, {(← get).names.size} names"

end VibeExtract

#eval show CommandElabM Unit from do discard <| VibeExtract.run.run {}
