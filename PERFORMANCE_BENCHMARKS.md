# Reproduction

Use Node 24, Python Playwright, Linux Chromium and WebGL 2 with SwiftShader. Run npm run build followed by npm run preview -- --port 4210. Run python3 tests/benchmark.py against that preview. The draw counter wraps four WebGL draw methods. Memory comes from Chromium performance.memory. These are small, single-run measurements under variable cloud load with no hardware GPU attribution. Benchmark data precedes a menu CSS-only fix. The last column of the Persian report uses the final benchmark, after limiting resident rigs.


## baseline

```json
{"firstDrawMs": 7778.099999999977, "fps": 2.6569442189322037, "meanMs": 376.3722222222222, "p95Ms": 666.6000000000004, "calls": 97, "jsHeap": 29084819, "version": "0.3.0", "buildBytes": 13745695}
```

## intermediate

```json
{"firstDrawMs": 11843.200000000186, "fps": 1.0237364674835705, "meanMs": 976.8138888888888, "p95Ms": 1799.9000000000015, "calls": 98, "jsHeap": 46762353, "version": "0.4.0", "buildBytes": 26046485}
```

## optimized

```json
{"firstDrawMs": 10026.400000000373, "fps": 2.5293865535000384, "meanMs": 395.3527777777778, "p95Ms": 649.9000000000015, "calls": 81, "jsHeap": 31373880, "version": "0.4.0", "buildBytes": 26091630}
```
