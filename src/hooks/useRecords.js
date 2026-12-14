import { useEffect, useState } from 'react';
import api from '../services/api';

export default function useRecords(path, key, failure) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api.get(path, { signal: controller.signal })
      .then(({ data }) => setRecords(data?.[key] || []))
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.response?.data?.message || failure);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [path, key, failure]);

  return { records, setRecords, loading, error };
}
