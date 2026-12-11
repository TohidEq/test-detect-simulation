// Verilog

module c17 (a,b,c,D,E,F);

input a,b,c;

output D,E,F;

wire L1;

nand x1 (L1, b, c);
nand x2 (D, a, b);
nand x3 (E, L1, c);
nand x4 (F, a, a);

endmodule
