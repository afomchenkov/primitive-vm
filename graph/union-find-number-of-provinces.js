{
  class UnionFind {
    constructor(sz) {
      for (let i = 0; i < sz; i++) {
        this.root[i] = i;
        this.rank[i] = 1;
        this.count = 0;
      }
    }

    find(x) {
      if (x == this.root[x]) {
        return x;
      }
      this.root[x] = this.find(this.root[x]);
      return this.root[x];
    }

    unionSet(x, y) {
      let rootX = this.find(x);
      let rootY = this.find(y);

      if (rootX != rootY) {
        if (this.rank[rootX] > this.rank[rootY]) {
          this.root[rootY] = rootX;
        } else if (this.rank[rootX] < this.rank[rootY]) {
          this.root[rootX] = rootY;
        } else {
          this.root[rootY] = rootX;
          this.rank[rootX] += 1;
        }

        // count the number of disjoint sets
        this.count--;
      }
    }

    getCount() {
      return this.count;
    }
  }

  const findCircleNum = (isConnected) => {
    let n = isConnected.length;
    if (n == 0) {
      return 0;
    }

    const uf = new UnionFind(n);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (isConnected[i][j] == 1) {
          uf.unionSet(i, j);
        }
      }
    }
    return uf.getCount();
  };
}
