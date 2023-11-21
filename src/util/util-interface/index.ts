export type Exactly<T> = {
    [P in keyof T]: T[P] extends object ? ExpandNextLayer<T[P]> : T[P];
};

export type ExpandNextLayer<T> = T extends infer O ? { [K in keyof O]: O[K] } : never;
