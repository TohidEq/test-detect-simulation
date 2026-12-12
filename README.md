# test-detect-simulation

Simulating the Test-Detect technique on [ISCAS'85 benchmark](https://sportlab.usc.edu/~msabrishami/benchmarks.html) circuits using single stuck-at fault models.

- It reads and parses `*.v`(verilog) benchmark files.

- Converts to `JSON`.

- Resolves `Fanouts` by adding `Buffers` and updating other gates inputs to new `Buffers` output. (OPTIONAL, can be disable in config file)

- Calculates `Test-Vectors` and all possible `Faults`.

- Simulates `Test-Vectors` on the benchmarks Circuits.

- Injects `Faults` on Simulated Circuits and check if it has `Failure` or not.

- Store all `Faults` with result of `Failure` for every `Test-Vectors`

- Save datas on `*.json` format:
  - `YourBenchmarkName.fanoutresolved-raw-circuit.json`
  - `YourBenchmarkName.faults.json`
  - `YourBenchmarkName.global-list.json`
  - `YourBenchmarkName.each-testvectors-new-faults.json`
  > [>> Click to jump to Example JSON Contents <<](#Examples)

Extre:

- Conifurable and colorized logs

## Demo Screenshots

> Result (verilog `./files/c-fanout.v` file)
>
> Config: 100% test-vectors, Ascending, colors: on
> ![Screenshot, c-fanout.v result test](readme_assets/ss-1.png)

> Fanout resolver
> ![Screenshot, c-fanout.v iows test](readme_assets/ss-2.png)

> Colorful logs
> ![Screenshot, c-fanout.v colorful logs](readme_assets/ss-3.png)

# Configuration and Run

- Open cmd/terminal in your desktop or anywhere you like.

- Clone repo:

```sh
git clone https://github.com/TohidEq/test-detect-simulation
```

- Go to `test-detect-simulation` folder:

```sh
cd test-detect-simulation
```

- Download any `cXXX.v` test benches and put them in `test-detect-simulation/files` folder

> You can find them in [ISCAS'85 benchmark](https://sportlab.usc.edu/~msabrishami/benchmarks.html) page
>
> -={{ thanks to [Mohammad Saeed Abrishami](https://sportlab.usc.edu/~msabrishami/) }}=-

- **(!important)** > create `.env` file in root of project
###  **(!important)** >> do not use `PERCENT` for large inputs benchmarks

```env
# ./ means root of project
WORKING_FILES_LOCATION="./files/"
STRUCTURAL_FILE="c-fanout.v"

# config:

# 0 : no resolve
# 1 : resolve fanouts and add buffers
FANOUT_RESOLVE=0


# "PERCENT" : active TEST_VECTORS_NUMBER !!! DO NOT USE IT FOR LARGE INPUTS BENCHMARKS
#  or
# "NUMBER"  : active TEST_VECTORS_PERCENT
TEST_VECTOR_TYPE="PERCENT"

# "ASC"    : lowest to highest      0-max
# "RANDOM" : random orders between  0-max
# "DESC"   : highest to lowset      max-0
TEST_VECTOR_ORDER="RANDOM"

# 3 inputs -> 100 = (8 test-vectors)
# 3 inputs -> 50 = (4 test-vectors)
TEST_VECTORS_PERCENT=100

# 4 = 4 test vectors
# 6 = 6 test vectors
TEST_VECTORS_NUMBER=4

# 0 : OFF -> no logs
# 1 : ON  -> you will see logs in terminal
LOGS=0
COLOR=1
```

- Install and run:

```sh
# PNPM:
pnpm i
pnpm run dev

# NPM:
npm i
npm run dev
```

## Examples

- Save datas on `*.json` format like:
  - `YourBenchmarkName.fanoutresolved-raw-circuit.json`

  > eg:

  ```json
  {
    "iows": {
      "N1": {
        "type": "input",
        "value": "x"
      },
      ...
      "N23": {
        "type": "output",
        "value": "x"
      },
      ...
      "N19": {
        "type": "wire",
        "value": "x"
      },
      "out_Buf60818361fer": {
        "type": "wire",
        "value": "x"
      },
      ...
    },
    "gates": {
      "NAND2_1": {
        "type": "nand",
        "out": "N10",
        "inputs": ["N1", "out_Buf63416274fer"]
      }, ...
    }
  }
  ```

  - `YourBenchmarkName.faults.json`

  > eg:

  ```json
  {
    "N2": ["st1"],
    "N22": ["st1"],
    "N23": ["st1"],
    "N16": ["st0"],
    "out_Buf68207894fer": ["st0"],
    "out_Buf60818361fer": ["st0"],
    "N7": ["st1"],
    "N19": ["st0"]
  }
  ```

  - `YourBenchmarkName.global-list.json`

  > eg:

  ```json
  {
    "testVecotrs": [["0", "0", "0", "0", "0"]],
    "testVectorsTested": [["0", "0", "0", "0", "0"]],
    "faultsData": {
      "failure": true,
      "faults": {
        "N2": ["st1"],
        "N22": ["st1"],
        "N23": ["st1"],
        "N16": ["st0"],
        "out_Buf68207894fer": ["st0"],
        "out_Buf60818361fer": ["st0"],
        "N7": ["st1"],
        "N19": ["st0"]
      }
    }
  }
  ```
  - `YourBenchmarkName.each-testvectors-new-faults.json`

  > eg on `c-fanout.v` ASC ordering 100% testvectors:

  ```json
  {
    "0-0-0": [
      "a-st1",
      "F-st0",
      "out_Buf67080708fer-st1",
      "out_Buf98871714fer-st1",
      "out_Buf80971246fer-st1",
      "c-st1",
      "E-st0",
      "out_Buf48374841fer-st1",
      "out_Buf85569290fer-st1",
      "D-st0"
    ],
    "0-0-1": [
      "c-st0",
      "E-st1",
      "out_Buf48374841fer-st0",
      "out_Buf85569290fer-st0",
      "b-st1",
      "out_Buf42549441fer-st1",
      "out_Buf22291918fer-st1",
      "L1-st0"
    ],
    "0-1-0": ["b-st0", "out_Buf42549441fer-st0", "out_Buf22291918fer-st0"],
    "0-1-1": ["L1-st1"],
    "1-0-0": [
      "a-st0",
      "F-st1",
      "out_Buf67080708fer-st0",
      "out_Buf98871714fer-st0",
      "out_Buf80971246fer-st0"
    ],
    "1-0-1": [],
    "1-1-0": ["D-st1"],
    "1-1-1": []
  }
  ```
