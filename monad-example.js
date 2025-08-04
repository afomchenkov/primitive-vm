interface Monad<T> {
  bind<U>(f: (x: T) => Monad<U>): Monad<U>;
}

class Box<T> implements Monad<T> {
  constructor(private value: T) {}

  bind<U>(f: (x: T) => Box<U>): Box<U> {
    return f(this.value);
  }
}

// Example usage
const box1 = new Box(5);
const box2 = new Box(3);

const result = box1.bind(x => box2.bind(y => new Box(x + y)));
console.log(result); // Box<number> { value: 8 }