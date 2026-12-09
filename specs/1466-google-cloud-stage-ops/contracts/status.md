# Status workflow contract

No caller inputs. App dispatch on main, attempt 1 only. One bounded GET with redirect refusal on the fixed Stage subscription path. No automatic retries. Validate success, object structure and exact full name/topic first.

- OFF means the exact resource returned no pushConfig field or an empty pushConfig object. A present null, non-object or unexpected config is UNKNOWN. A present BigQuery, Cloud Storage or other alternate delivery configuration is UNKNOWN regardless of pushConfig.
- ON requires HTTPS, the exact immutable Netlify deploy host pattern and RTDN function path, no query or fragment, exact Stage push SA, and audience equal to the full endpoint. Emit the parsed deploy ID. For initial acceptance, recognize only endpoint and OIDC fields plus absent or empty push attributes. Classify other provider defaults as UNKNOWN until documented and confirmed during separately approved readback.
- UNKNOWN exits nonzero and reports a reason code. Only emit recognized configuration fields. No raw provider error, foreign URL, or credentials in logs.

The receipt is advisory and reflects a single GET. For a current status comparison require checkedAt within the preceding 60 seconds and compare the emitted deploy ID to the verified Preview pin. An older receipt, UNKNOWN, or a deploy mismatch cannot establish current OFF or matching ON. Status grants no authority. The supervised window uses existing Preview and heartbeat verification. Emergency OFF and closeout use the existing Cloud Shell readback.
