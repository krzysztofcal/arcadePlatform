# Operating the Sit & Go calendar

A database administrator manages `private.tournament_settings.event_calendar` through the approved database change process. The default value is an empty JSON array. Publishing a new schedule and enabling it require explicit OWNER approval in the target environment. Do not edit tournament rows, wallets or ledgers.

## Sample configuration

These examples are disabled. The administrator chooses the date and timezone before activation. Entry and prize amounts are CH. Both percentages are rounded down to whole CH. Any remaining CH goes to first place. For a 101 CH entry and a 65% split the prizes are 394 and 212 CH. Existing #797 tie rules apply.

```json
[
  {"kind":"CUP_XMAS","name":"Christmas Cup","theme":"christmas","enabled":false,"repeat":"once","start":"2026-12-25T19:00","zone":"Europe/Warsaw","registrationMinutes":60,"entryCh":100,"firstPercent":65,"qualifyingDays":0},
  {"kind":"CUP_NIGHT","name":"Midnight Tournament","theme":"midnight","enabled":false,"repeat":"daily","start":"2027-01-01T00:00","until":"2027-01-31","zone":"Europe/Warsaw","registrationMinutes":30,"entryCh":500,"firstPercent":65,"qualifyingDays":0},
  {"kind":"CUP_SUNDAY","name":"Sunday High Roller","theme":"royal","enabled":false,"repeat":"weekly","start":"2027-01-03T20:00","zone":"Europe/Warsaw","registrationMinutes":120,"entryCh":2500,"firstPercent":70,"qualifyingDays":0},
  {"kind":"CUP_CHAMPS","name":"Champions Cup","theme":"champions","enabled":false,"repeat":"weekly","start":"2027-01-02T18:00","zone":"Europe/Warsaw","registrationMinutes":60,"entryCh":100,"firstPercent":65,"qualifyingDays":30}
]
```

## Editing and verification

1. Read the current array and keep unrelated rows. Use a transaction and lock the settings singleton before editing. The database rejects duplicate keys, invalid zones and invalid prices. Use a fresh stable key per series. Preserve a published edition’s key until it finishes.
2. Review the entire array, bot budget and local start with the OWNER. Save the approved array as one value. Enable just the intended series. The master switch must already be on. The scheduler checks changes every five seconds.
3. Check the public summary for the shared UTC start and the immutable published price. Verify two local clocks. Confirm that a nonqualifying player sees the restriction. Qualification counts a settled win, including shared first, in the 720 hours ending immediately before registration opens.
4. To stop future starts, disable the series. Leave it disabled until the scheduler has cancelled pending editions and verified refunds. Started games retain their snapshot. Removing a series has the same effect. A release hold preserves unopened calendar events and refunds open registrations. A cancelled occurrence cannot be reused. After a refund, daily and weekly series advance to the next valid date. A cancelled one-off needs a new date.
5. Editing the configuration of an enabled series affects the next unpublished edition. Daily and weekly events keep local wall time across DST. A nonexistent local time skips the occurrence. An ambiguous time uses PostgreSQL's standard-time choice. The end date is inclusive in the organizer’s zone.
