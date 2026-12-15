// A new URL for each redesign keeps old immutable image caches out of shared links.
export const summitCard = '/images/bright-forge-summit-1200x630.jpg';
export const summitAlt = 'Bright Forge SEO Agency Philippines. British-led, based in Quezon City. An orange trail climbs a mountain to the summit.';
export function socialImage(image: string | undefined, title: string) {
  const url = new URL(image || summitCard, 'https://brightforge.com.ph');
  const branded = url.pathname === summitCard;
  return { url: url.href, branded, alt: branded ? summitAlt : title };
}
