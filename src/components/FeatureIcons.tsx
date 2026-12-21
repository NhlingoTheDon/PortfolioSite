export function UnlimitedDesignIcon() {
  const dots: Array<[number, number]> = [
    // Top row (slanted right)
    [13.5, 2.5],
    [18.5, 2.5],
    [23.5, 2.5],
    [28.5, 2.5],
    // Middle row
    [8.2, 7.8],
    [13.2, 7.8],
    [18.2, 7.8],
    [23.2, 7.8],
    // Bottom row
    [3, 13.1],
    [8, 13.1],
    [13, 13.1],
  ];

  return (
    <svg
      width="32"
      height="16"
      viewBox="0 0 32 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-[30px] h-[15px] text-white"
    >
      {dots.map(([cx, cy], index) => (
        <circle
          key={index}
          cx={cx}
          cy={cy}
          r="1.35"
          fill="currentColor"
          opacity={index === 5 ? 0.55 : index === 10 ? 0.7 : 0.95}
        />
      ))}
    </svg>
  );
}

export function CustomerSupportIcon() {
  const dots: Array<[number, number]> = [
    [2.5, 2.5],
    [13.5, 2.5],
    [5.25, 5.25],
    [10.75, 5.25],
    [8, 8],
    [5.25, 10.75],
    [10.75, 10.75],
    [2.5, 13.5],
    [13.5, 13.5],
  ];

  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-[17px] h-[17px] text-white"
    >
      {dots.map(([cx, cy], index) => (
        <circle
          key={index}
          cx={cx}
          cy={cy}
          r="1.2"
          fill="currentColor"
          opacity={index === 4 ? 0.45 : 0.95}
        />
      ))}
    </svg>
  );
}
