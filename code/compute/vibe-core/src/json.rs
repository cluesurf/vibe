//! Deterministic `serde_json` helpers with `-0.0` normalization and finite float verification.

use serde::Serialize;
use serde_json::Value;

/// Recursively normalizes JSON numbers (converting `-0.0` to `0.0`) and verifies all numbers are finite.
pub fn sanitize_json_value(val: &mut Value) {
    match val {
        Value::Number(n) => {
            if let Some(f) = n.as_f64() {
                assert!(f.is_finite(), "non-finite float in JSON output");
                if f == 0.0 && f.is_sign_negative() {
                    if let Some(z) = serde_json::Number::from_f64(0.0) {
                        *n = z;
                    }
                }
            }
        }
        Value::Array(arr) => {
            for item in arr {
                sanitize_json_value(item);
            }
        }
        Value::Object(map) => {
            for (_, v) in map.iter_mut() {
                sanitize_json_value(v);
            }
        }
        _ => {}
    }
}

/// Serializes any `Serialize` struct to deterministic pretty JSON (with `-0.0` normalized to `0.0`).
pub fn to_pretty_json_deterministic<T: Serialize>(value: &T) -> Result<String, serde_json::Error> {
    let mut val = serde_json::to_value(value)?;
    sanitize_json_value(&mut val);
    let mut out = serde_json::to_string_pretty(&val)?;
    out.push('\n');
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeMap;

    #[test]
    fn normalizes_negative_zero() {
        let mut m = BTreeMap::new();
        m.insert("a", -0.0f64);
        m.insert("b", 1.5f64);
        let s = to_pretty_json_deterministic(&m).unwrap();
        assert!(!s.contains("-0.0"));
        assert!(s.contains("\"a\": 0.0"));
    }
}
