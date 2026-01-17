import { renderHook, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { useJobs } from '../../hooks/useJobs';
import * as jobsApi from '../../api/jobsApi';
import { mockJobs } from '../utils';

vi.mock('../../api/jobsApi');

describe('useJobs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads jobs on mount', async () => {
    vi.mocked(jobsApi.fetchJobs).mockResolvedValue(mockJobs);

    const { result } = renderHook(() => useJobs());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.jobs).toEqual(mockJobs);
    expect(result.current.error).toBeNull();
  });

  it('handles fetch error', async () => {
    const errorMessage = 'Failed to fetch';
    vi.mocked(jobsApi.fetchJobs).mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useJobs());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe(errorMessage);
    expect(result.current.jobs).toEqual([]);
  });

  it('refetches jobs when refetch is called', async () => {
    vi.mocked(jobsApi.fetchJobs).mockResolvedValue(mockJobs);

    const { result } = renderHook(() => useJobs());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    vi.mocked(jobsApi.fetchJobs).mockResolvedValue([mockJobs[0]]);

    await result.current.refetch();

    expect(result.current.jobs).toHaveLength(1);
  });
});