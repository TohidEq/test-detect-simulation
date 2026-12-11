import { fanoutResolver } from "./fanout-resolver.js";
import { FileManager } from "./file-manager.js";
import { verilogParser } from "./parsers/verilog.js";


// const x = process.env.NAME;
// console.log(x)

const xx = new FileManager("./files/c17-fanout.v");
const yy = await xx.read()
// console.log(yy)

// const zz = new FileManager("./files/a.txt");
// await zz.write("abcd\nefg")
// await zz.append("appended\ntest")


console.log(verilogParser(yy).gates.x1?.inputs)

fanoutResolver(verilogParser(yy))
