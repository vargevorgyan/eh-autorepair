interface FormLoadingProps {
  size?: number;
  color?: string;
  className?: string;
  label?: string;
}

export function FormLoading({
  size = 120,
  color = "#D4AF37",
  className,
  label = "Loading",
}: FormLoadingProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="status"
      aria-label={label}>
      <circle cx="60" cy="60" r="18" fill={color} opacity="0.15">
        <animate
          attributeName="r"
          values="18;32;18"
          dur="1.8s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.15;0;0.15"
          dur="1.8s"
          repeatCount="indefinite"
        />
      </circle>

      <ellipse
        cx="60"
        cy="60"
        rx="42"
        ry="18"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeDasharray="55 30"
        opacity="0.7">
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 60 60"
          to="360 60 60"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </ellipse>

      <ellipse
        cx="60"
        cy="60"
        rx="42"
        ry="18"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeDasharray="25 45"
        opacity="0.4">
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="180 60 60"
          to="-180 60 60"
          dur="2s"
          repeatCount="indefinite"
        />
      </ellipse>

      <circle cx="60" cy="60" r="8" fill={color}>
        <animate
          attributeName="r"
          values="8;11;8"
          dur="0.9s"
          repeatCount="indefinite"
        />
      </circle>

      <g>
        <circle cx="102" cy="60" r="5" fill={color} />

        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 60 60"
          to="360 60 60"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </g>

      <g>
        <circle cx="60" cy="42" r="3" fill={color} />

        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 60 60"
          to="-360 60 60"
          dur="1.1s"
          repeatCount="indefinite"
        />
      </g>
    </svg>
  );
}
