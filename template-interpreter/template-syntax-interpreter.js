const template = require('./example-template.json');

/**
 * Main point the easy extensibiliity and support of a new syntax (possibly dynamic registration of handlers)
 *
 * 1. parse the syntax and convert it to utility function (pipe syntax)
 * 2. execute the utility function and get result
 * 3. handle result appropriately
 *
 * Accepted syntax:
 * - '<< order.items >>'
 * - '# << $index >> - << repeat.items.values >>'
 * - 'Something <<  some.reference.to >> and another << some.referene.to.another  >> and the end'
 * - 'Some utility function << #isString(customer.email) >>'
 *
 * > Example syntax for date/time util function as pipe:
 * - 'Some text << order.confirmation_time | date:format(HH:MM) >> time'
 * - 'Some text addition << order.delivery_time, order.delivery_delay | date:format(HH:MM) >> time added'
 * - 'Something << order.total_price, order.items.total_price | math:max >> total value'
 * - 'Some price $<< order.total_price | number:format(0.00) >> total value'
 * - 'Some text << order.description ?? order.address ?? order.subText >> total value'
 * - 'Some text << order.description ?? order.delivery_time, order.delivery_delay | math:max >> total value'
 * - 'Some text << order.delivery_time ? order.delivery_time | date:format(HH:MM) : order.expected_time | date:format(HH:MM) >> date'
 *
 *
 * > Template example syntax:
 * time: '#(ExecStr TimeFormatter(delivery.order_sent_at == "" ?
 *      delivery.estimated_pickup_at :
 *      delivery.original_scheduled_pickup_at, 5))#'
 *
 * difference: '#(ExecStr TimeDiffFromNowTo((delivery.order_sent_at == "" ?
 *      delivery.estimated_pickup_at :
 *      delivery.original_scheduled_pickup_at) + "5m"))#'
 *
 * rules: '(courier.status == "working" || courier.status == "ending" ||
 *    courier.status == "temp_not_working") && (delivery.status == "picked_up" ||
 *    delivery.status == "left_pickup" || delivery.status == "near_dropoff")'
 *
 * RFC3339 format:
 * - https://medium.easyread.co/understanding-about-rfc-3339-for-datetime-formatting-in-software-engineering-940aa5d5f68a
 *
 * ------------------------------------------------------------
 *
 * Supported grammar:
 * > date:
 * date:format(HH:mm) - takes one param, must be date string of RFC3339 format
 * date:add(time_in_seconds) - takes one param, adds the 'time_in_seconds' to the base value
 * date:timeNow -
 * date:diffFromNowTo -
 *
 * Example:
 *    ‘Rider break time << rider.break_time | date:format(HH:mm) >>’
 *    ‘Expected delay time: << rider.delivery_time | date:add(5000) | date:format(HH:mm) >>’
 *
 * > math:
 * math:max
 * math:ceil
 * math:floor
 * math:add
 * math:subtract
 * math:divide
 *
 * > number:
 * number:format(0.00)
 *
 * Example: ‘Order total price: $<< order.total_price | number:format(0.00) >>’
 *
 * > string:
 * string:capitalize
 * string:contains
 *
 * > currency:
 * currency:format(‘$0.00’)
 *
 * > conditional evaluation:
 * Example:
 *    << order.description ?? order.address ?? order.subText >>
 *    << order.description ? order.address : order.subText >>
 *    << order.total_price > 100 ? “Full Refund” : “Not Full Refund” >>
 *
 * ------------------------------------------------------------
 *
 *
 *  * Check parsing libs for DSL (https://github.com/topics/domain-specific-language):
 *
 * - Ohm: https://github.com/harc/ohm
 * - Antlr4: https://github.com/antlr/antlr4
 * - Pegjs: https://github.com/pegjs/pegjs
 * - Nearley: https://github.com/kach/nearley
 *
 *
 * Parsing flow:
 * 1 - analyse the syntax, if error, return an empty string as a fallback
 * 2 - split into tokens
 * 3 - check if interpolation data is available and valid
 * 4 - go over the sequence of pipes to execute the result
 */

class TemplateSyntaxInterpreter {
  #template = null;
  #handlers = []; // new Map()

  constructor(template) {
    this.#template = template;
  }

  parsePages() {
    return this.#template.pages || [];
  }

  registerHandler(namespace, key, handler) {
    this.#handlers.push(handler);
  }

  // registerHandler('date', 'format', () => {})
  // registerHandler('date', 'add', () => {})
  //
  // should be easy to register new handlers, possibly dynamically
}

const interpreter = new TemplateSyntaxInterpreter(template);
const pages = interpreter.parsePages();

// console.log('> ', pages);

// params comma separated
// validate if the pipe function supports params and params number is correct
// validate that pipes chain passes the correct value type
{
  const testStrings = [
    'Some text << order.confirmation_time | date:format(HH:MM) >> time, and another price data with $[<<order.price |number:format(0.00) >>] time!',
    'Some text addition << order.delivery_time, order.delivery_delay | date:format(HH:MM) >> time added',
    'Something << order.total_price, order.items.total_price | math:max >> total value',
    'Some price $<< order.total_price | number:format(0.00) >> total value',
    'Rider break time <<rider.break_time|date:format(HH:mm)>>',
    'Expected delay time: << rider.delivery_time | date:add(5000) | date:format(HH:mm) >>',
    'Order total price: $<< order.total_price | number:format(0.00) >>',
    // Conditional syntax parsing is harder and may be postponed
    // 'Some text << order.description ?? order.address ?? order.subText >> total value',
    // '<< order.description ?? order.address ?? order.subText >>',
    // '<< order.total_price > 100 ? "Full Refund" : "Not Full Refund" >>'
  ];

  // Parsing rules for finding the interpolate location and replace with values:
  // 1 - go over the string, check with Regexp + replace the valid interpolation substring
  // 2 - calculate interpolation value and if valid replace(initialToken, value)
  //
  // skip false positives for interpolation syntax like only open or close braces 'this is << test of > something' or 'this is test < of something >>'

  // How to register Util function: must define params number/type, must defined return type
  // for the next pipe if applicable

  const tokenizer = (input) => {
    let cursor = 0;
    let tokens = [];

    while (cursor < input.length) {
      // We're also going to store the `cursor` character in the `input`.
      let char = input[cursor];

      // The first thing we want to check for is an open parenthesis. This will
      // later be used for `CallExpression` but for now we only care about the
      // character.
      //
      // We check to see if we have an open parenthesis:
      if (char === '(') {
        tokens.push({
          type: 'paren',
          value: '(',
        });

        cursor++;
        continue;
      }

      if (char === ')') {
        tokens.push({
          type: 'paren',
          value: ')',
        });
        cursor++;
        continue;
      }

      let WHITESPACE = /\s/;
      if (WHITESPACE.test(char)) {
        cursor++;
        continue;
      }

      // The next type of token is a number. This is different than what we have
      // seen before because a number could be any number of characters and we
      // want to capture the entire sequence of characters as one token.
      //
      //   (add 123 456)
      //        ^^^ ^^^
      //        Only two separate tokens
      //
      // So we start this off when we encounter the first number in a sequence.
      let NUMBERS = /[0-9]/;
      if (NUMBERS.test(char)) {
        // We're going to create a `value` string that we are going to push
        // characters to.
        let value = '';

        // Then we're going to loop through each character in the sequence until
        // we encounter a character that is not a number, pushing each character
        // that is a number to our `value` and incrementing `cursor` as we go.
        while (NUMBERS.test(char)) {
          value += char;
          char = input[++cursor];
        }

        // After that we push our `number` token to the `tokens` array.
        tokens.push({ type: 'number', value });

        // And we continue on.
        continue;
      }

      // We'll also add support for strings in our language which will be any
      // text surrounded by double quotes (").
      //
      //   (concat "foo" "bar")
      //            ^^^   ^^^ string tokens
      //
      // We'll start by checking for the opening quote:
      if (char === '"') {
        // Keep a `value` variable for building up our string token.
        let value = '';

        // We'll skip the opening double quote in our token.
        char = input[++cursor];

        // Then we'll iterate through each character until we reach another
        // double quote.
        while (char !== '"') {
          value += char;
          char = input[++cursor];
        }

        // Skip the closing double quote.
        char = input[++cursor];

        // And add our `string` token to the `tokens` array.
        tokens.push({ type: 'string', value });

        continue;
      }

      // The last type of token will be a `name` token. This is a sequence of
      // letters instead of numbers, that are the names of functions in our lisp
      // syntax.
      //
      //   (add 2 4)
      //    ^^^
      //    Name token
      //
      let LETTERS = /[a-z]/i;
      if (LETTERS.test(char)) {
        let value = '';

        // Again we're just going to loop through all the letters pushing them to
        // a value.
        while (LETTERS.test(char)) {
          value += char;
          char = input[++cursor];
        }

        // And pushing that value as a token with the type `name` and continuing.
        tokens.push({ type: 'name', value });

        continue;
      }

      // Finally if we have not matched a character by now, we're going to throw
      // an error and completely exit.
      throw new TypeError('I dont know what this character is: ' + char);
    }

    // Then at the end of our `tokenizer` we simply return the tokens array.
    return tokens;
  };

  class ParamLiteral {
    value;
  }

  class CallExpression {
    namespace;
  }

  /**
   * 'this is a test string << order.delivery_time, order.delivery_delay | date:format(HH:MM) >>' - one translation unit for interpolation
   * 1. after parsing steps we should have 'paramsRegistry: "paramLiterals: []", 'callExpressionsStack: "callExpressions: []"'
   * 2. validate contexts, validate params and call expressions signature, check against registered util functions
   *    - if any misalignment, have a 'mild' fall back scenario, the final step is to return an empty string
   * 3.
   */

  const tokenizer_split = (input) => {
    const firstPipe = input.indexOf('|');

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

  const CallStack = [];

  const strs = [
    'order.delivery_time, order.delivery_delay | date:format:short',
    'order.delivery_time,order.delivery_delay|math:max|date:format(HH:MM)',
    //   ParamLiteral        ParamLiteral            CallExpression
    'order.total_price | number:format(0.00)',
    'rider.delivery_time | date:add(5000) | date:format(HH:mm)',
  ];

  const utilsRegistry = {
    // namespace/function
    date: {
      format: { descriptor: { params: 0, return: 0 }, executor: () => {} },
      add: { descriptor: { params: 0, return: 0 }, executor: () => {} },
      timeNow: { descriptor: { params: 0, return: 0 }, executor: () => {} },
      diffFromNowTo: {
        descriptor: { params: 0, return: 0 },
        executor: () => {},
      },
    },
    math: {
      max: { descriptor: { params: 0, return: 0 }, executor: () => {} },
      ceil: { descriptor: { params: 0, return: 0 }, executor: () => {} },
      floor: { descriptor: { params: 0, return: 0 }, executor: () => {} },
      add: { descriptor: { params: 0, return: 0 }, executor: () => {} },
      subtract: { descriptor: { params: 0, return: 0 }, executor: () => {} },
      divide: { descriptor: { params: 0, return: 0 }, executor: () => {} },
    },
    number: {
      format: { descriptor: { params: 0, return: 0 }, executor: () => {} },
    },
    string: {
      capitalize: { descriptor: { params: 0, return: 0 }, executor: () => {} },
      contains: { descriptor: { params: 0, return: 0 }, executor: () => {} },
    },
    currency: {
      format: { descriptor: { params: 0, return: 0 }, executor: () => {} },
    },
  };

  strs.forEach((str) => {
    console.log('Result: ', tokenizer_split(str));
  });
}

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

// Functor
const Functor = (value) => ({
  map: (fn) => Functor(fn(value)),
  value,
});

const detectiveFunctor = Functor('🧐');
console.log(detectiveFunctor);

const detectiveThumbsUp = detectiveFunctor.map(
  (value) => `Investigation Complete ${value} 👍, the functor works!`
);

console.log('Functor result: ', detectiveThumbsUp);
