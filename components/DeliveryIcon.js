// Delivery rider on a scooter with a food box and speed lines (original drawing).
// Drawn in currentColor so it takes the colour and font-size of the text around it,
// just like the Font Awesome icons it sits next to.
const DeliveryIcon = ({ className = "", title }) => (
  <svg
    className={`kk-delivery-icon ${className}`.trim()}
    viewBox="0 0 64 46"
    width="1.39em"
    height="1em"
    fill="currentColor"
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
    focusable="false"
  >
    {/* speed lines */}
    <rect x="0" y="25" width="8" height="2.6" rx="1.3" />
    <rect x="1.6" y="30" width="7.6" height="2.6" rx="1.3" />
    <rect x="0.4" y="35" width="7.4" height="2.6" rx="1.3" />
    {/* food box */}
    <rect x="9" y="12" width="14" height="12" rx="1.6" />
    {/* rider: helmet with visor, body + arm, leg */}
    <path d="M35.6.8c3 0 5.3 2.3 5.3 5 0 .6-.1 1.1-.3 1.6h-2.9c-.5 0-.9.4-.9.9s.4.9.9.9h1.8c-1 1-2.300 1.6-3.900 1.6-3 0-5.300-2.200-5.300-5s2.300-5 5.300-5z" />
    <path d="M30.4 11.8c3.4-1.6 7.6-.8 9.2 2.4l1.6 3 4.6-4.3c.7-.6 1.7-.6 2.3.1.6.6.5 1.6-.1 2.2l-5.4 5.2c-1 1-2.6.7-3.3-.5l-.7-1.3-1 2.4H27.2l.9-5.4c.3-1.700 1.1-3 2.3-3.800z" />
    <path d="M27.4 19.6h11.8c2.6 0 4 1.8 3.600 4.200l-.9 5.4h.7c.6 0 1 .4 1 1v.8h-5.8l.9-6.2H27.4z" />
    {/* scooter: rear body + floorboard (cut around the rear wheel), steering column, handlebar, front fender */}
    <path d="M10.5 36c0-6 4-9.600 10.5-9.600h10.5c2.3 0 3.700 1.200 4.200 3.400l.5 2.400h8l.9 3.800H28.6a8.6 8.6 0 0 0-16.4 0z" />
    <path d="M43.6 33.8 48.4 13.8h3.2l-4.7 20z" />
    <rect x="46" y="11.4" width="10" height="3" rx="1.5" />
    <path d="M43.7 36.4a8.600 8.600 0 0 1 16.600 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    {/* wheels */}
    <circle cx="20.4" cy="38.6" r="5.3" fill="none" stroke="currentColor" strokeWidth="3.4" />
    <circle cx="52" cy="38.6" r="5.3" fill="none" stroke="currentColor" strokeWidth="3.4" />
  </svg>
);

export default DeliveryIcon;
