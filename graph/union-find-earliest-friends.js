// Union-Find (a.k.a Disjoint-Set) is a data structure that keeps track of the
// connectivities among interconnected individuals efficiently. With Union-Find,
// one can quickly determine which group a specific individual belongs to. In
// addition, one can quickly merge two individuals together along with the two
// groups that they belong to.
{
  class UnionFind {
    group;
    rank;

    constructor(size) {
      this.group = new Array(size);
      this.rank = new Array(size);
      for (let person = 0; person < size; ++person) {
        this.group[person] = person;
        this.rank[person] = 0;
      }
    }

    /** Return the id of group that the person belongs to. */
    find(person) {
      if (this.group[person] != person)
        this.group[person] = this.find(this.group[person]);
      return this.group[person];
    }

    /**
     * If it is necessary to merge the two groups that x, y belong to.
     * @return true: if the groups are merged.
     */
    union(a, b) {
      let groupA = this.find(a);
      let groupB = this.find(b);
      let isMerged = false;

      // The two people share the same group.
      if (groupA == groupB) return isMerged;

      // Otherwise, merge the two groups.
      isMerged = true;
      // Merge the lower-rank group into the higher-rank group.
      if (this.rank[groupA] > this.rank[groupB]) {
        this.group[groupB] = groupA;
      } else if (this.rank[groupA] < this.rank[groupB]) {
        this.group[groupA] = groupB;
      } else {
        this.group[groupA] = groupB;
        this.rank[groupB] += 1;
      }

      return isMerged;
    }
  }

  class Solution1 {
    earliestAcq(logs, n) {
      // In order to ensure that we find the _earliest_ moment,
      // first of all we need to sort the events in chronological order.
      logs.sort((log1, log2) => {
        return log1 > log2;
      });

      // Initially, we treat each individual as a separate group.
      let groupCount = n;
      let uf = new UnionFind(n);

      for (let log of logs) {
        let timestamp = log[0];
        let friendA = log[1];
        let friendB = log[2];
        // We merge the groups along the way.
        if (uf.union(friendA, friendB)) {
          groupCount -= 1;
        }

        // The moment when all individuals are connected to each other.
        if (groupCount == 1) {
          return timestamp;
        }
      }

      // There are still more than one groups left,
      //  i.e. not everyone is connected.
      return -1;
    }
  }
}

// DFS solution
{
  const N = 100001;
  const adj = new Array(N);
  const visited = new Array(N);

  const DFS = (s, vertex, characters, indices) => {
    characters.push(s[vertex]);
    indices.push(vertex);

    visited[vertex] = true;

    for (const adjacent of adj[vertex]) {
      if (!visited[adjacent]) {
        DFS(s, adjacent, characters, indices);
      }
    }
  };

  const smallestStringWithSwaps = (s, pairs) => {
    for (const edge of pairs) {
      let source = edge[0];
      let destination = edge[1];

      adj[source].push(destination);
      adj[destination].push(source);
    }

    for (let vertex = 0; vertex < s.length; vertex++) {
      if (!visited[vertex]) {
        let characters = [];
        let indices = [];

        DFS(s, vertex, characters, indices);
        // Sort the list of characters and indices
        characters.sort((a, b) => a.localeCompare(b));
        indices.sort((a, b) => a.localeCompare(b));

        // Store the sorted characters corresponding to the index
        for (let index = 0; index < characters.length; index++) {
          s[indices[index]] = characters[index];
        }
      }
    }

    return s;
  };
}
