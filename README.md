# test-detect-simulation
Simulating the Test-Detect technique on [ISCAS'85 benchmark](https://sportlab.usc.edu/~msabrishami/benchmarks.html) circuits using single stuck-at fault models.




## Configuration

> create `.env` file in root of project


```env
# ./ means root of project
WORKING_FILES_LOCATION="./files/"
STRUCTURAL_FILE="c-fanout.v"

# config:

# "PERCENT" : active TEST_VECTORS_NUMBER
#  or
# "NUMBER"  : active TEST_VECTORS_PERCENT
TEST_VECTOR_TYPE="PERCENT"

# 3 inputs -> 100 = (8 test-vectors)
# 3 inputs -> 50 = (4 test-vectors)
TEST_VECTORS_PERCENT=100

# 4 = 4 test vectors
# 6 = 6 test vectors
TEST_VECTORS_NUMBER=4

# 0 : OFF -> no logs
# 1 : ON  -> you will see logs in terminal
LOGS=0
```
