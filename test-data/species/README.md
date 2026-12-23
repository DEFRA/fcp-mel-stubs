# Synthetic Species test data

This area is an illustrative skeleton for the MEL Species CSV. It is based on
the supplied headers and representative plant values in
`Synthetic-Test-Data-Generation-Approach.md`; the approved FMDS-303 template
and FMDS-304 rules remain authoritative once available.

Generate a seeded smoke dataset:

```sh
npm run generate:test-data -- --seed=2025 --profile=smoke
```

Available profiles are `smoke`, `regression`, and `volume`. Output is written
to `test-data/species/generated/` and is not intended to be committed. The
generator defaults to 100% valid baseline records. The optional `--valid`
argument currently accepts only `100`; other values are rejected until
invalid generation is implemented.
