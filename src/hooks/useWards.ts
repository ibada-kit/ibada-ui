import { useState, useEffect } from 'react';
import { donationsApi } from '../services/api';
import type { WardOption } from '../types';

let cachedWards: WardOption[] | null = null;
let fetchPromise: Promise<WardOption[]> | null = null;

const DEFAULT_MADAVOOR_NAMES: Record<number, string> = {
  1: 'Ankathayi',
  2: 'Eravannur North',
  3: 'Eravannur South',
  4: 'Nariyachal',
  5: 'Pullaloor',
  6: 'Eranhukunnu',
  7: 'Rampoyil',
  8: 'Madavoor',
  9: 'Madavoormukku',
  10: 'Paimbalassery',
  11: 'Kottakkavayal',
  12: 'Arambram',
  13: 'Chakkalakkal',
  14: 'Arambram West',
  15: 'Pullikkoth',
  16: 'Arankilthazham',
  17: 'Muttanchery',
  18: 'Pullorammal',
  19: 'Chathanarambu'
};

function mergeMadavoorWards(apiWards: WardOption[], panchayath: string): WardOption[] {
  const byNum = new Map<number, WardOption>();
  for (const w of apiWards) {
    if (w.wardNumber > 0) {
      byNum.set(w.wardNumber, w);
    }
  }
  if (panchayath.toLowerCase() === 'madavoor') {
    for (let num = 1; num <= 19; num++) {
      if (!byNum.has(num)) {
        byNum.set(num, {
          wardNumber: num,
          wardName: DEFAULT_MADAVOOR_NAMES[num] || `Ward ${num}`,
          panchayath
        });
      }
    }
  }
  return Array.from(byNum.values()).sort((a, b) => a.wardNumber - b.wardNumber);
}

export function useWards(panchayath = 'Madavoor') {
  const [wards, setWards] = useState<WardOption[]>(() => {
    if (cachedWards && cachedWards.length > 0) return cachedWards;
    return Array.from({ length: 19 }, (_, i) => ({
      wardNumber: i + 1,
      wardName: DEFAULT_MADAVOOR_NAMES[i + 1] || `Ward ${i + 1}`,
      panchayath
    }));
  });
  const [loading, setLoading] = useState<boolean>(!cachedWards);

  useEffect(() => {
    let isMounted = true;

    if (cachedWards) {
      setWards(cachedWards);
      setLoading(false);
      return;
    }

    if (!fetchPromise) {
      fetchPromise = donationsApi.getWards(panchayath).then((data) => {
        const merged = mergeMadavoorWards(data, panchayath);
        cachedWards = merged;
        return merged;
      });
    }

    fetchPromise.then((data) => {
      if (isMounted) {
        setWards(data);
        setLoading(false);
      }
    }).catch(() => {
      if (isMounted) {
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [panchayath]);

  return { wards, loading };
}
