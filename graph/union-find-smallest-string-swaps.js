// Note: The important point to note here is that if we have pairs like (a, b)
// and (b, c), then we can swap characters at indices a and c. Although we don't
// have the pair (a, c), we can still swap them by first swapping them with the
// character at index b. Thus, because we can swap the characters at these indices
// any number of times, we can rearrange the characters a, b, and c into any order.
class UnionFind {
  constructor(sz) {
    this.root = new Array(sz);
    this.rank = new Array(sz);

    for (let i = 0; i < sz; i++) {
      this.root[i] = i;
      this.rank[i] = 1;
    }
  }

  find(x) {
    if (x == this.root[x]) {
      return x;
    }
    return (this.root[x] = this.find(this.root[x]));
  }

  unionSet(x, y) {
    let rootX = this.find(x);
    let rootY = this.find(y);

    if (rootX != rootY) {
      if (this.rank[rootX] > this.rank[rootY]) {
        this.root[rootY] = rootX;
        this.rank[rootX] += this.rank[rootY];
      } else if (this.rank[rootX] < this.rank[rootY]) {
        this.root[rootX] = rootY;
        this.rank[rootY] += this.rank[rootX];
      } else {
        this.root[rootY] = rootX;
        this.rank[rootX]++;
      }
    }
  }
}

function smallestStringWithSwaps(s, pairs) {
  const uf = new UnionFind(s.length);
  for (let edge of pairs) {
    const [source, destination] = edge;
    uf.unionSet(source, destination);
  }

  const rootToComponent = new Map();
  for (let vertex = 0; vertex < s.length; vertex++) {
    let root = uf.find(vertex);
    if (rootToComponent.has(root)) {
      rootToComponent.get(root).push(vertex);
    } else {
      rootToComponent.set(root, [vertex]);
    }
  }

  let smallestString = Array.from({ length: s.length }, (_) => ' ');
  for (let indices of rootToComponent.values()) {
    let characters = [];
    for (let index of indices) {
      characters.push(s[index]);
    }
    characters.sort((a, b) => a.localeCompare(b));
    for (let index = 0; index < indices.length; index++) {
      smallestString[indices[index]] = characters[index];
    }
  }

  return smallestString.join('');
}

let str = 'fqtvkfkt';
let pairs = [
  [2, 4],
  [5, 7],
  [1, 0],
  [0, 0],
  [4, 7],
  [0, 3],
  [4, 1],
  [1, 3],
];
console.log('Result: ', smallestStringWithSwaps(str, pairs));
