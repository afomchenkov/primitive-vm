/**
 * - Stack Frames
 * Stack Frames are a data type used by many runtimes, not just Python. Stack Frames allow
 * functions to be called and variables to be returned between functions. Stack Frames also
 * contain arguments, local variables, and other stateful information. A Stack Frame exists
 * for every function call, and they are stacked in sequence.
 *
 *
 *  The evaluation loop will take a code object and convert it into a series of frame objects
 *  The interpreter has at least one thread
 *  Each thread has a thread state
 *  Frame Objects are executed in a stack, called the frame stack
 *  Variables are referenced in av alue stack
 */

const utilsRegistry = {
  // namespace/function/path
  date: {
    format: {},
    add: {},
    timeNow: {},
    diffFromNowTo: {},
  },
  math: {
    max: {
      handleName: 'math:max',
      inputHandleSignature: {
        params: [
          {
            type: 'spread:number',
            position: 0,
          },
        ],
      },
      outputHandleSignature: {
        returnValues: {
          type: 'number',
        },
      },
      handle: (...values) => {
        return Math.max(...values);
      },
    },
    ceil: {
      handleName: 'math:ceil',
      inputHandleSignature: {
        params: [
          {
            type: 'number',
            position: 0,
          },
        ],
      },
      outputHandleSignature: {
        returnValues: {
          type: 'number',
        },
      },
      handle: (value) => {
        return Math.ceil(value);
      },
    },
    floor: {
      handleName: 'math:floor',
      inputHandleSignature: {
        params: [
          {
            type: 'number',
            position: 0,
          },
        ],
      },
      outputHandleSignature: {
        returnValues: {
          type: 'number',
        },
      },
      handle: (value) => {
        return Math.floor(value);
      },
    },
    add: {
      handleName: 'math:add',
      inputHandleSignature: {
        params: [
          {
            type: 'number',
            position: 0,
          },
          {
            type: 'number',
            position: 1,
          },
        ],
      },
      outputHandleSignature: {
        returnValues: {
          type: 'number',
        },
      },
      handle: (value1, value2) => {
        return Number(value1) + Number(value2);
      },
    },
    subtract: {
      handleName: 'math:subtract',
      inputHandleSignature: {
        params: [
          {
            type: 'number',
            position: 0,
          },
          {
            type: 'number',
            position: 1,
          },
        ],
      },
      outputHandleSignature: {
        returnValues: {
          type: 'number',
        },
      },
      handle: (value1, value2) => {
        return Number(value1) - Number(value2);
      },
    },
    divide: {
      handleName: 'math:divide',
      inputHandleSignature: {
        params: [
          {
            type: 'number',
            position: 0,
          },
          {
            type: 'number',
            position: 1,
          },
        ],
      },
      outputHandleSignature: {
        returnValues: {
          type: 'number',
        },
      },
      handle: (value1, value2) => {
        // throw/handle zero divide by zero
        return Number(value1) / Number(value2);
      },
    },
  },
  number: {
    format: {
      // handle descriptor
      handleName: 'number:format',
      inputHandleSignature: {
        params: [
          {
            type: 'number',
            position: 0,
          },
        ],
      },
      outputHandleSignature: {
        returnValues: {
          type: 'string',
        },
      },
      handle: (value) => {
        return value;
      },
    },
  },
  string: {
    capitalize: {},
    contains: {},
  },
  currency: {
    format: {},
  },
};

const tokenizer_split = (input) => {
  const firstPipe = input.indexOf('|');

  // no util expressions
  if (firstPipe === -1) {
    // no piped functions, check if valid param, no other tokens, if all good, do interpolation job
    const firstParamsSeparator = input.indexOf(',');
    const tokensSize = input.split(' ');
    // or more tokens space separated
    if (firstParamsSeparator !== -1 || tokensSize > 1) {
      throw new Error('Only one param must be specified for interpolation.');
    } else {
      // do interpolation
      return 'interpolated-value-1';
    }
  }

  const params = input.substring(0, firstPipe);
  const expressions = input.substring(firstPipe + 1);

  console.log(
    'params > ',
    params.split(',').map((param) => param.trim())
  );
  console.log(
    'expressions > ',
    expressions.split('|').map((expression) => expression.trim())
  );

  return null;
};

const strs = [
  'order.delivery_time, order.delivery_delay | date:format:short',
  'order.delivery_time,order.delivery_delay|math:max|date:format(HH:MM)',
  //   ParamLiteral        ParamLiteral            CallExpression
  'order.total_price | number:format(0.00)',
  'rider.delivery_time | date:add(5000) | date:format(HH:mm)',
];

strs.forEach((str) => {
  console.log('Result: ', tokenizer_split(str));
});

const CallStackFramse = [];
