const {
  tokenizer,
  parser,
  transformer,
  codeGenerator,
  compiler,
} = require('./tiny-compiler/index');
const assert = require('assert');

const input = '(add 2 (subtract 4 2))';
const output = 'add(2, subtract(4, 2));';

const tokens = [
  { type: 'paren', value: '(' },
  { type: 'name', value: 'add' },
  { type: 'number', value: '2' },
  { type: 'paren', value: '(' },
  { type: 'name', value: 'subtract' },
  { type: 'number', value: '4' },
  { type: 'number', value: '2' },
  { type: 'paren', value: ')' },
  { type: 'paren', value: ')' },
];

const ast = {
  type: 'Program',
  body: [
    {
      type: 'CallExpression',
      name: 'add',
      params: [
        {
          type: 'NumberLiteral',
          value: '2',
        },
        {
          type: 'CallExpression',
          name: 'subtract',
          params: [
            {
              type: 'NumberLiteral',
              value: '4',
            },
            {
              type: 'NumberLiteral',
              value: '2',
            },
          ],
        },
      ],
    },
  ],
};

const newAst = {
  type: 'Program',
  body: [
    {
      type: 'ExpressionStatement',
      expression: {
        type: 'CallExpression',
        callee: {
          type: 'Identifier',
          name: 'add',
        },
        arguments: [
          {
            type: 'NumberLiteral',
            value: '2',
          },
          {
            type: 'CallExpression',
            callee: {
              type: 'Identifier',
              name: 'subtract',
            },
            arguments: [
              {
                type: 'NumberLiteral',
                value: '4',
              },
              {
                type: 'NumberLiteral',
                value: '2',
              },
            ],
          },
        ],
      },
    },
  ],
};

let parsedTokens = tokenizer(input);
console.log('Parsed tokens: ', parsedTokens);
assert.deepStrictEqual(
  parsedTokens,
  tokens,
  'Tokenizer should turn `input` string into `tokens` array'
);

let parsedAst = parser(tokens);
console.log('Parsed AST: ', parsedAst);
assert.deepStrictEqual(
  parsedAst,
  ast,
  'Parser should turn `tokens` array into `ast`'
);

let parsedNewAst = transformer(ast);
console.log('Parsed new AST: ', parsedNewAst);
assert.deepStrictEqual(
  parsedNewAst,
  newAst,
  'Transformer should turn `ast` into a `newAst`'
);

let generatedOutput = codeGenerator(newAst);
console.log('Generated output: ', generatedOutput);
assert.deepStrictEqual(
  generatedOutput,
  output,
  'Code Generator should turn `newAst` into `output` string'
);

let compilerOutput = compiler(input);
console.log('Compiler output: ', compilerOutput);
assert.deepStrictEqual(
  compilerOutput,
  output,
  'Compiler should turn `input` into `output`'
);

console.log('All Passed!');
