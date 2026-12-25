import pickle, sys
from genera import *
from multiprocessing import Pool
if __name__ == '__main__':
    C = [c for c in (sys.argv[1:] or CAT) if CAT[c][1] == 4]
    with Pool(4) as p: P = p.map(estallido, [(c, j) for c in C for j in range(4)], 1)
    for c in C: a, _ = pickle.load(open('sal_%s.pkl' % c, 'rb')); e = [q for q in P if q['cat'] == c]; pickle.dump((a, e), open('sal_%s.pkl' % c, 'wb')); print(c, ['%.2f' % rms(q['y'][0]) for q in e])
