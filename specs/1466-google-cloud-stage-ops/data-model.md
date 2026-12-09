# Status receipt

A transient Actions summary records run ID, attempt, checked time, fixed subscription and topic, and classification OFF, ON, or UNKNOWN. For recognized ON it also records the parsed deploy ID, immutable endpoint, OIDC identity and audience. UNKNOWN includes only a bounded reason code and approved target identifiers. No durable state store, message payload, arbitrary URL, provider response body, token, or heartbeat data.
