{
  // After finding the root node, we can update the parent node of all traversed elements to
  // their root node. When we search for the root node of the same element again, we only need
  // to traverse two elements to find its root node, which is highly efficient. So, how could
  // we efficiently update the parent nodes of all traversed elements to the root node? The
  // answer is to use “recursion”. This optimization is called “path compression”, which
  // optimizes the find function.

  // time complexity - O(N)
  class UnionFindPathCompression {
    constructor(sz) {
      for (let i = 0; i < sz; i++) {
        root[i] = i;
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
        this.root[rootY] = rootX;
      }
    }

    connected(x, y) {
      return this.find(x) == this.find(y);
    }
  }

  // UnionFindPathCompression uf(10);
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
