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

### Reproducing the modular branch comparison

Run tests/benchmark.py with PROFILE_SCENARIO set to bay, ward or duel. Set PROFILE_DEVICE=desktop for the non-touch 1280×720 configuration. PROFILE_FRAMES controls the sample length. For a second checked-out build set GAME_URL and PROFILE_DIST to its server and emitted folder. Collect three runs per build without other browser workloads. The first draw clock starts when the mode is selected. JS heap reporting depends on Chromium. Raw short-sample values for the concurrent software-rendering run follow. The build identifier is determined by the served directory, irrespective of local npm version metadata.


#### Before

```json
[
  {
    "firstDrawMs": 12219.699999999255,
    "fps": 1.4084903800107047,
    "meanMs": 709.9799999999999,
    "p95Ms": 1000.1000000000022,
    "calls": 81,
    "jsHeap": 36185320,
    "scenario": "bay",
    "device": "mobile",
    "frames": 10,
    "version": "0.4.0 baseline",
    "buildBytes": 26091797
  },
  {
    "firstDrawMs": 9182.20000000298,
    "fps": 0.8942224288869612,
    "meanMs": 1118.2900000000002,
    "p95Ms": 1533.2999999999993,
    "calls": 81,
    "jsHeap": 33941410,
    "scenario": "bay",
    "device": "mobile",
    "frames": 10,
    "version": "0.4.0 baseline",
    "buildBytes": 26091797
  },
  {
    "firstDrawMs": 25190.89999999851,
    "fps": 0.7017790097898171,
    "meanMs": 1424.95,
    "p95Ms": 2066.5999999999985,
    "calls": 81,
    "jsHeap": 31453815,
    "scenario": "bay",
    "device": "mobile",
    "frames": 10,
    "version": "0.4.0 baseline",
    "buildBytes": 26091797
  }
]
```

#### After

```json
[
  {
    "firstDrawMs": 11611.89999999851,
    "fps": 1.5464555239391313,
    "meanMs": 646.6400000000001,
    "p95Ms": 883.3000000000029,
    "calls": 82,
    "jsHeap": 34862383,
    "scenario": "bay",
    "device": "mobile",
    "frames": 10,
    "version": "0.4.1 pre-optimization gates build",
    "buildBytes": 26104758
  },
  {
    "firstDrawMs": 14565.800000000745,
    "fps": 0.5682011886768867,
    "meanMs": 1759.94,
    "p95Ms": 2716.5,
    "calls": 82,
    "jsHeap": 31150652,
    "scenario": "bay",
    "device": "mobile",
    "frames": 10,
    "version": "0.4.1 pre-optimization gates build",
    "buildBytes": 26104758
  },
  {
    "firstDrawMs": 17458,
    "fps": 0.7026024394356699,
    "meanMs": 1423.2799999999995,
    "p95Ms": 2383.300000000003,
    "calls": 82,
    "jsHeap": 31668847,
    "scenario": "bay",
    "device": "mobile",
    "frames": 10,
    "version": "0.4.1 pre-optimization gates build",
    "buildBytes": 26104758
  }
]
```
