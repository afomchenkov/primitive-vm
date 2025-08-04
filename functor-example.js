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


// ----------
interface Functor<T> {
  map<U>(f: (x: T) => U): Functor<U>;
}

class Box<T> implements Functor<T> {
  constructor(private value: T) {}

  map<U>(f: (x: T) => U): Box<U> {
    const newValue = f(this.value);
    return new Box(newValue);
  }
}

// Example usage
const box = new Box(5);

const newBox = box.map((x: number) => x + 2);
console.log(newBox); // Box<number> { value: 7 }