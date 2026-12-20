// A small holly sprig (two leaves, a bud leaf and three berries), drawn for the
// Christmas theme. Size it with className (it keeps its 12:7 shape).
const LEAF = "M0 0 Q6.0 -3.7 12.0 -10.8 Q18.0 -7.3 24.0 -14.0 Q30.0 -7.3 36.0 -10.8 Q42.0 -3.7 48.0 -0.0 Q42.0 3.7 36.0 10.8 Q30.0 7.3 24.0 14.0 Q18.0 7.3 12.0 10.8 Q6.0 3.7 0.0 0.0 Z";

export default function Holly({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 70" aria-hidden="true" focusable="false">
      <g transform="translate(60 40)">
        <g transform="rotate(-160)">
          <path d={LEAF} fill="#123A2A" />
          <path d="M2 0 L44 0" stroke="#2E5A44" strokeWidth="1" strokeLinecap="round" />
        </g>
        <g transform="rotate(-20)">
          <path d={LEAF} fill="#1B4A35" />
          <path d="M2 0 L44 0" stroke="#3A6A52" strokeWidth="1" strokeLinecap="round" />
        </g>
        <g transform="rotate(-95) scale(.72)">
          <path d={LEAF} fill="#0F2E20" />
        </g>
        <circle cx="-5" cy="-3" r="6" fill="#9E1B24" />
        <circle cx="6" cy="-5" r="5.5" fill="#B22430" />
        <circle cx="1" cy="5" r="5.5" fill="#8E1620" />
        <circle cx="-7" cy="-5" r="1.6" fill="#fff" opacity=".55" />
        <circle cx="4.5" cy="-7" r="1.4" fill="#fff" opacity=".55" />
        <circle cx="-0.5" cy="3" r="1.4" fill="#fff" opacity=".5" />
      </g>
    </svg>
  );
}
