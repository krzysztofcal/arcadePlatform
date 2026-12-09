# Status workflow contract

No caller inputs. App dispatch on main, attempt 1 only. One bounded GET with redirect refusal on the fixed Stage subscription path. No automatic retries. Validate success, object structure and exact full name/topic first.

- OFF means the exact resource returned no pushConfig field or an empty pushConfig object. A present null, non-object or unexpected config is UNKNOWN.
- ON requires HTTPS, the exact immutable Netlify deploy host pattern and RTDN function path, no query or fragment, exact Stage push SA, and audience equal to the full endpoint. Handle only explicitly supported provider defaults confirmed by the approved readback. Other shapes are UNKNOWN.
- UNKNOWN exits nonzero and reports a reason code. Only emit recognized configuration fields. No raw provider error, foreign URL, or credentials in logs.

ON reports delivery configuration. It does not attest that the deploy is the current alias, that a window is approved, or that a runner is healthy. Use existing Preview validation and heartbeat procedures in the supervised window.
