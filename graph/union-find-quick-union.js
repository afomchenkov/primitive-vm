{
  // time complexity - O(N)
  class UnionFindQuickUnion {
    constructor(sz) {
      for (let i = 0; i < sz; i++) {
        this.root[i] = i;
      }
    }

    // The find function finds the root node of a given vertex.
    find(x) {
      while (x != this.root[x]) {
        x = this.root[x];
      }

      return x;
    }

    // The union function unions two vertices and makes their root nodes the same.
    unionSet(x, y) {
      let rootX = this.find(x);
      let rootY = this.find(y);

      if (rootX != rootY) {
        this.root[rootY] = rootX;
      }
    }

    connected(x, y) {
      return this.find(x) == this.find(y);
    }
  }

  // UnionFindQuickUnion uf(10);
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
