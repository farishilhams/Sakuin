/**
 * Bespoke geometric brand mark for Sakuin ("pocket ledger" silhouette):
 * a tucked warm-brass ledger card inside a crisp paper pocket on Petrol Teal.
 */
export default function SakuinLogo({ className = "w-9 h-9", monochrome = false }) {
   if (monochrome) {
      return (
         <svg
            viewBox="0 0 64 64"
            fill="none"
            className={className}
            aria-hidden="true"
         >
            <rect
               x="19"
               y="13"
               width="26"
               height="9"
               rx="3.5"
               fill="currentColor"
               fillOpacity="0.45"
            />
            <path
               d="M15 24.5H25.2L32 29.8L38.8 24.5H49V38C49 44.6274 43.6274 50 37 50H27C20.3726 50 15 44.6274 15 38V24.5Z"
               fill="currentColor"
            />
         </svg>
      );
   }

   return (
      <svg
         viewBox="0 0 64 64"
         fill="none"
         className={className}
         aria-hidden="true"
      >
         <defs>
            <linearGradient
               id="sakuinMarkGrad"
               x1="6"
               y1="58"
               x2="58"
               y2="6"
               gradientUnits="userSpaceOnUse"
            >
               <stop offset="0%" stopColor="#073B40" />
               <stop offset="60%" stopColor="#0A5C64" />
               <stop offset="100%" stopColor="#137D85" />
            </linearGradient>
         </defs>

         <rect width="64" height="64" rx="16" fill="url(#sakuinMarkGrad)" />
         <rect
            x="0.75"
            y="0.75"
            width="62.5"
            height="62.5"
            rx="15.25"
            stroke="#FFFFFF"
            strokeOpacity="0.18"
            strokeWidth="1"
         />

         {/* Tucked warm-brass ledger card */}
         <rect x="19" y="13" width="26" height="14" rx="4" fill="#C9A45A" />

         {/* Crisp paper pocket body with sculpted V-mouth */}
         <path
            d="M15 24.5H25.2L32 29.8L38.8 24.5H49V38C49 44.6274 43.6274 50 37 50H27C20.3726 50 15 44.6274 15 38V24.5Z"
            fill="#F4F5F2"
         />

         {/* Petrol Teal pocket snap button */}
         <circle cx="32" cy="38" r="3.4" fill="#0A5C64" />
      </svg>
   );
}
