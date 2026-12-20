export const sortSubmissionsNewestFirst = (submissions) => (
  [...submissions].sort((a, b) => {
    const timeDifference = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (Number.isFinite(timeDifference) && timeDifference !== 0) return timeDifference;
    return String(b._id).localeCompare(String(a._id));
  })
);
