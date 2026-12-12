import { colorText } from "./utils/color-text.js";
import { isLogAllow } from "./utils/log-handler.js";

export function generateTestVector({
  numberOfInputs = 2,
  howManyTestVectors = -1, // -1:all   n:n
  ordering = 0, // 1:asc   0:random   -1:desc
}): Array<Array<LogicValue>> {
  isLogAllow() &&
    console.log(
      colorText("\n>> Start :: \t", "green"),
      colorText("generateTestVector"),
    );

  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(",
      colorText("generateTestVector"),
      ")\t :: ",
      colorText(" Number of Inputs: ", "magenta"),
      numberOfInputs,
    );
  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(",
      colorText("generateTestVector"),
      ")\t :: ",
      colorText(" Order style: ", "magenta"),
      ordering == 0 ? "Random" : ordering == 1 ? "Ascending" : "Descending",
    );

  let maxTestVectorCounts = 2 ** numberOfInputs;
  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(",
      colorText("generateTestVector"),
      ")\t :: ",
      colorText("Maximum Available Test Vectors: ", "magenta"),
      maxTestVectorCounts,
    );

  let testVectorCounts =
    howManyTestVectors > 0 ? howManyTestVectors : maxTestVectorCounts;

  // handle if testvecor count was more than possible testvectors
  if (testVectorCounts > maxTestVectorCounts)
    testVectorCounts = maxTestVectorCounts;

  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(",
      colorText("generateTestVector"),
      ")\t :: ",
      colorText(" Generating (", "magenta"),
      testVectorCounts,
      colorText(") Test Vectors :", "magenta"),
    );

  const testVectorArrayRaw: Array<number> = [];
  const testVectorArray: Array<Array<string>> = [];

  // asc all:
  const whatToDoEverySteps = ordering === 1 ? 1 : -1;
  let currentTestVectorValue = ordering === 1 ? 0 : maxTestVectorCounts - 1;

  // (-1) bcz: 4 =>  3=[11]: {00,01,10,11} ???????

  // Repeat ("testVectorCounts") times, create test vectors, random/asc/desc
  for (let i = 0; i < testVectorCounts; i++) {
    // if RANDOM selection:
    if (ordering === 0) {
      let sucessInsertRandomTestVector = false;
      while (!sucessInsertRandomTestVector) {
        currentTestVectorValue = Math.floor(
          Math.random() * maxTestVectorCounts,
        );

        if (!testVectorArrayRaw.includes(currentTestVectorValue)) {
          sucessInsertRandomTestVector = true;
          testVectorArrayRaw.push(currentTestVectorValue);
        }
      }
    } else {
      // Asc/Desc items selection:
      try {
        testVectorArrayRaw.push(currentTestVectorValue);
      } catch (err: any) {
        console.log(currentTestVectorValue, err)
      }
      currentTestVectorValue += whatToDoEverySteps;
    }

    // currentTestVectorValue++;
  }

  testVectorArrayRaw.forEach((item) => {
    const binaryValueArray = item
      .toString(2)
      .padStart(numberOfInputs, "0")
      .split("");

    isLogAllow() &&
      console.log(
        colorText("\t\t>>-=> ", "red"),
        "(",
        colorText("generateTestVector"),
        ")\t :: ",
        colorText("Generated Test Vecor :: ", "magenta"),
        colorText(binaryValueArray.join(" ")),
      );

    testVectorArray.push(binaryValueArray);
  });

  isLogAllow() &&
    console.log(
      colorText(">> End   :: \t", "green"),
      colorText("generateTestVector"),
      "\n",
    );
  return testVectorArray as Array<Array<LogicValue>>;
}
