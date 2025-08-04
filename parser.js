// `SELECT movie.name FROM movie`
// `SELECT movie.name FROM movie WHERE movie.directorID = 1`
// `SELECT movie.name, director.name`
// `SELECT movie.name, director.name FROM movie JOIN director ON director.id = movie.directorID`
// `SELECT movie.name, director.name FROM director JOIN movie ON director.id = movie.directorID`
// `SELECT movie.name, actor.name FROM movie
//      JOIN actor_to_movie ON actor_to_movie.movieID = movie.id
//      JOIN actor ON actor_to_movie.actorID = actor.id
//      WHERE actor.name <> 'Daniel Craig'`
//
//
// Syntax to support:
//  - SELECT
//  - FROM - identifies the primary table to select records from
//  - JOIN - any number of optional JOIN clauses which join another table
//           to the table identified by the FROM clause, all of which will
//           be treated as INNER JOINs.
//  - WHERE - an optional WHERE clause with only one condition
//
//
// ---------------------------------------------------
// SQL Equal (=) Operator
// SQL Not Equal (!= or <>) Operator
// SQL Greater Than (>) Operator
// SQL Less Than (<) Operator
// SQL Greater Than or Equal To (>=) Operator
// SQL Less Than or Equal To (<=) Operator
// SQL Not Less Than (!<) Operator
// SQL Not Greater Than (!>) Operator
// ---------------------------------------------------
//
// Here is an EBNF grammar of the SQL queries you will need to be able to handle.
// Note that SQL is not case sensitive; SELECT and select are equivalent.
//
// query         =  select, ws, from, [ ws, join ], [ ws, where ] ;
// select        =  "SELECT ", column-id, [ { ", ", column-id } ] ;
// from          =  "FROM ", table-name, [ { ws, join } ] ;
// join          =  "JOIN ", table-name, " on ", value-test ;
// where         =  "WHERE ", value-test ;
// value-test    =  value, comparison, value;
// column-id     =  table-name, ".", column-name ;
// table-name    = ? a valid SQL table name ? ;
// column-name   = ? a valid SQL column name ? ;
// value         =  column-id | const
// comparison    =  " = " | " > " | " < " | " <= " | " >= " | " <> " ;
// const         =  ? a number ? | ? a SQL single-quoted string ? ;
// ws            = " " | "\n" | ws, ws ;

const dbItems = require('./database');

function SQLEngine(database) {
  const keywords = {
    select: 'SELECT',
    from: 'FROM',
    join: 'JOIN',
    where: 'WHERE',
    sequence: ['from', 'join', 'where', 'select'],
  };
  const equalityMap = {
    '=': '==',
    '<>': '!=',
    '!=': '!=',
    '>': '>',
    '<': '<',
    '>=': '>=',
    '<=': '<=',
    '!<': '>',
    '!>': '<',
  };

  function isKeyword(k) {
    return keywords.sequence.indexOf(k) > -1;
  }

  function parseExpression(keyword, expressions, expressionsStack) {
    let index = expressions.findIndex((k) => k.toLowerCase() === keyword);
    if (index !== -1) {
      let key = expressions[index];
      let value = expressions[index + 1];

      if (value && !isKeyword(value)) {
        expressionsStack.push({
          keyword: key.toUpperCase(),
          expression: value,
        });
      }
      expressions.splice(index, isKeyword(value) ? 1 : 2);
      parseExpression(keyword, expressions, expressionsStack);
    }
  }

  function tableToObjects(items, expression) {
    return items.map((row) => {
      return Object.keys(row).reduce((result, property) => {
        result[`${expression}.${property}`] = row[property];
        return result;
      }, {});
    });
  }

  function mergeTable(existingTable, newTable, fromExisting, fromNew) {
    return existingTable.reduce((joined, row) => {
      const correspondingRecords = newTable.filter(
        (record) => record[fromNew] === row[fromExisting]
      );

      if (correspondingRecords.length) {
        correspondingRecords.forEach((newRecord) => {
          joined.push({
            ...row,
            ...newRecord,
          });
        });
      }
      return joined;
    }, []);
  }

  function parseQuery(query) {
    const keywordsIndexes = [];
    keywords.sequence.forEach((keyword) => {
      const keywordRegex = new RegExp(`${keyword}`, 'gi');
      const keyWordIndex = query.search(keywordRegex);
      keywordsIndexes.push(keyWordIndex);
    });

    const parse = query.split(/(select\s|from\s|join\s|where\s)/gi);
    const sanitizedParse = parse
      .filter((expression) => !!expression)
      .map((expression) => {
        return expression.trim().replaceAll('\n', '');
      });

    const expressions = [...sanitizedParse];
    const expressionsStack = [];
    for (let keyword of keywords.sequence) {
      parseExpression(keyword, expressions, expressionsStack);
    }

    return {
      query,
      keywordsIndexes,
      sanitizedParse,
      expressionsStack,
    };
  }

  this.execute = function (query) {
    console.log(query);
    if (!String.prototype.replaceAll) {
      String.prototype.replaceAll = function (str, newStr) {
        if (
          Object.prototype.toString.call(str).toLowerCase() ===
          '[object regexp]'
        ) {
          return this.replace(str, newStr);
        }
        return this.replace(new RegExp(str, 'g'), newStr);
      };
    }

    const { expressionsStack } = parseQuery(query.trim());
    const instructions = [...expressionsStack];
    const executionMap = new Map();
    let result = [];

    while (instructions.length) {
      const { keyword, expression } = instructions.shift();

      switch (keyword) {
        case keywords.from: {
          const [tableToJoin] = expression.split(' ');
          const data = tableToObjects(database[tableToJoin], tableToJoin);
          executionMap.set(tableToJoin, {});
          result.push(...data);
          break;
        }
        case keywords.join: {
          const [tableToJoin, _, predicate] = expression
            .split(/(on)/gi)
            .map((v) => v.trim());
          const nextTableItems = tableToObjects(
            database[tableToJoin],
            tableToJoin
          );
          const [propA, propB] = predicate.split('=').map((v) => v.trim());
          const tablePick = propA.split('.')[0];
          result = executionMap.has(tablePick)
            ? mergeTable(result, nextTableItems, propA, propB)
            : mergeTable(result, nextTableItems, propB, propA);
          executionMap.set(tableToJoin, {});
          break;
        }
        case keywords.where: {
          const existingProps = Object.keys(result[0] || {});
          const operation = Object.keys(equalityMap).find((p) =>
            new RegExp(`( ${p} )`, 'gi').test(expression)
          );
          const isProperty = (val) => existingProps.indexOf(val) != -1;
          const sanitizeValue = (p) => {
            if (p[0] === "'") {
              p = p.substring(1);
            }
            if (p[p.length - 1] === "'") {
              p = p.substring(0, p.length - 1);
            }
            return p.replaceAll("''", "'");
          };

          if (existingProps.length && operation && expression) {
            const [propA, propB] = expression
              .split(operation)
              .map((v) => v.trim());
            const predicate = equalityMap[operation];
            try {
              result = result.filter((row) => {
                if (isProperty(propA) && !isProperty(propB)) {
                  return eval(
                    `"${row[propA]}" ${predicate} "${sanitizeValue(propB)}"`
                  );
                }
                if (!isProperty(propA) && isProperty(propB)) {
                  return eval(
                    `${sanitizeValue(propA)} ${predicate} "${row[propB]}"`
                  );
                }
                if (isProperty(propA) && isProperty(propB)) {
                  return eval(`"${row[propA]}" ${predicate} "${row[propB]}"`);
                }
                return true;
              });
            } catch (error) {
              console.error(error.message);
            }
          }
          break;
        }
        case keywords.select: {
          const filterBy = expression.split(',').map((v) => v.trim());
          result = result.map((row) => {
            return filterBy.reduce((object, property) => {
              object[property] = row[property];
              return object;
            }, {});
          });
          break;
        }
        default: {
          throw new Error('Unsupported expression type');
        }
      }
    }
    return result;
  };
}

const db = new SQLEngine(dbItems.database1);
const testQueries = [
  `SELECT movie.name FROM movie`,
  `SELECT movie.name FROM movie WHERE movie.directorID = 1`,
  `SELECT movie.name, director.name`,
  `SELECT movie.name, director.name
    FROM movie
    JOIN director ON director.id = movie.directorID`,
  `SELECT movie.name, director.name
    FROM director
    JOIN movie ON director.id = movie.directorID`,
  // `SELECT movie.name, actor.name
  //   FROM movie
  //   JOIN actor_to_movie ON actor_to_movie.movieID = movie.id
  //   JOIN actor ON actor_to_movie.actorID = actor.id
  //   WHERE actor.name <> 'Daniel Craig'`,
  `SELECT movie.name, actor.name FROM movie JOIN actor_to_movie ON actor_to_movie.movieID = movie.id JOIN actor ON actor_to_movie.actorID = actor.id WHERE actor.name <> 'Daniel Craig'`,
];
// console.log(db.execute(testQueries[5]));
// testQueries.forEach((query, i) => {
//   console.log(i + 1, db.execute(query));
// });
// console.log(
//   db.execute(
//     `SELECT movie.name, director.name FROM director JOIN movie ON director.id = movie.directorID`
//   )
// );
console.log(
  db.execute(
    `SELECT movie.title FROM movie WHERE movie.title = 'Pirates of the Caribbean: Dead Man''s Chest'`
    // `SELECT movie.title FROM movie WHERE movie.title = 'The Dark Knight'`
  )
);

// db1
// `SELECT movie.title FROM movie WHERE movie.title = 'Pirates of the Caribbean: Dead Man''s Chest'`
//
// db2
// SELECT movie.id, movie.title FROM director
// JOIN movie ON movie.directorID = director.id
// JOIN actor_to_movie on actor_to_movie.movieID = movie.id where director.name = 'Lee Unkrich'
//
// db3
// select movie.directorID, actor.name from actor
// JOIN actor_to_movie ON actor_to_movie.actorID = actor.id
// JOIN movie ON movie.id = actor_to_movie.movieID where movie.year = 1995
//
// db4
// select movie.title from actor
// join actor_to_movie ON actor_to_movie.actorID = actor.id
// join movie ON movie.id = actor_to_movie.movieID where movie.year = 2009
//
// db5
// SELECT actor.name, director.id, movie.id
// FROM director JOIN movie on movie.directorID = director.id
// JOIN actor_to_movie on actor_to_movie.movieID = movie.id
// JOIN actor ON actor.id = actor_to_movie.actorID
//
// db6
// select actor.id FROM actor
// JOIN actor_to_movie on actor_to_movie.actorID = actor.id
// JOIN movie on movie.id = actor_to_movie.movieID
// join director on director.id = movie.directorID
// WHERE actor.name = 'Ian McShane'

////////////////////////////////////////////////////////////////////////////////////////////////////

// const node = {
//   type: 'CallExpression',
//   name: 'select',
//   params: [{
//     type: 'PropertyLiteral',
//     value: 'movie.name',
//   }, {
//     type: 'PropertyLiteral',
//     value: 'actor.name',
//   }]
// }

// SELECT movies.title, actors.name
// FROM movies
// JOIN actors_in_movies ON actors_in_movies.movieID = movies.ID
// JOIN actors ON actors_in_movies.actorID = actors.ID
// WHERE movies.cert <= 15
//
// * FROM *                                         * First JOIN *                 * Second JOIN *                              * WHERE *
// [ movies ]                                      [ actors_in_movies ]            [ actors ]
//  { id: 1, title: "The Matrix", cert: 15 }        { actorID: 1, movieID: 1 }      { id: 1, name: "Keanu Reeves" }             true
//  \* mutiple matching rows in actors_in_movies;   { actorID: 2, movieID: 1 }      { id: 2, name: "Carrie-Anne Moss" }         true
//    row duplicated \*
//  { id: 2, title: "Titanic", cert: 12 }           { actorID: 3, movieID: 2 }      \* no matching row found; entire row
//                                                                                    (including movies and actors_in_movies)
//                                                                                    is omitted
//  { id: 3, title: "Alien", cert: 18 }             { actorID: 4, movieID: 3 }      { id: 4, name: "Sigourney Weaver" }         false
//
// * SELECT *
//  { movies.title: "The Matrix", actors.name: "Keanu Reeves" }
//  { movies.title: "The Matrix", actors.name: "Carrie-Anne Moss" }
