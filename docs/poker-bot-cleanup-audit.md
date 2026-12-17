# Orphan cleanup cost • 17 December 2026

Production aggregate snapshot, no gameplay data retrieved. The leading poker_tables statement by total execution time in the sampled pg_stat_statements history was the orphan sweep (37,580 calls, mean 664.79 ms, 21,697 shared buffer hits per call). These are cumulative observations, not the current rate. Continuous table supervision averaged 4.9 ms. Estimated 12,977 poker_state rows versus only 49 distinct tables in poker_hole_cards. No evidence that indexes or pool funding logic need changes for this path.

The sweep and backlog now start from distinct tables with at least one card older than the later enabled cutoff. [PostgreSQL GREATEST](https://www.postgresql.org/docs/17/functions-conditional.html#FUNCTIONS-GREATEST-LEAST) ignores a null argument. Neither window enabled means no candidate. This is a necessary condition only. All cards in each hand still participate in MAX. The two retention windows, action checks, state lock, limits and skip-locked rules remain authoritative.

## Local measurement

PostgreSQL 17.11, disposable database. 13,000 closed tables and state objects with 1,100-byte filler, 2,900 two-day-old card rows on 49 tables, matching action for every hand, indexed (table_id, hand_id). One-day bot cutoff, human disabled, limits 25. After ANALYZE, six alternating [EXPLAIN ANALYZE](https://www.postgresql.org/docs/17/using-explain.html) runs with BUFFERS and TIMING OFF in a rolled-back transaction. Zero rows removed. Median 110.6 to 10.3 ms, root shared buffer hits 69,818 to 3,591. Synthetic, warm, sparse backlog. This does not predict production latency. The added aggregate scans cards and may cost more on a dense backlog. No extra DB requests or response columns.

Follow the historical orphan SQL rollout gate in poker-deployment.md on Stage before WS Preview. Compare both query plans, verify rollback and counts and defer deploy on regression. No speculative index, new migration, ledger or retention policy changes.
