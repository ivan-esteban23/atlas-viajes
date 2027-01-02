export const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem('atlas-' + k);
      return v == null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('atlas-' + k, JSON.stringify(v));
    } catch (e) {}
  },
};
