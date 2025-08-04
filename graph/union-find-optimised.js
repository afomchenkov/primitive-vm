{
  class UnionFindOptimised {
    constructor(sz) {
      for (let i = 0; i < sz; i++) {
        this.root[i] = i;
        this.rank[i] = 1;
      }
    }

    find(x) {
      if (x == this.root[x]) {
        return x;
      }

      this.root[x] = this.find(root[x]);
      return this.root[x];
    }

    unionSet(x, y) {
      let rootX = this.find(x);
      let rootY = this.find(y);

      if (rootX != rootY) {
        if (this.rank[rootX] > this.rank[rootY]) {
          this.root[rootY] = rootX;
        } else if (rank[rootX] < this.rank[rootY]) {
          this.root[rootX] = rootY;
        } else {
          this.root[rootY] = rootX;
          this.rank[rootX] += 1;
        }
      }
    }

    connected(x, y) {
      return this.find(x) == this.find(y);
    }
  }

  // UnionFindOptimised uf(10);
  // 1-2-5-6-7 3-8-9 4
  // uf.unionSet(1, 2);
  // uf.unionSet(2, 5);
  // uf.unionSet(5, 6);
  // uf.unionSet(6, 7);
  // uf.unionSet(3, 8);
  // uf.unionSet(8, 9);
  // 1-2-5-6-7 3-8-9-4
  // uf.unionSet(9, 4);
}
