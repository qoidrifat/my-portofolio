// @ts-check
// NARA profile avatar — custom portrait served from /public/nara.jpg.

/** @typedef {{ className?: string }} NaraAvatarProps */

const NARA_AVATAR_SRC = '/nara.jpg';

/**
 * NARA avatar in a circular frame. Used in the chat header (large) and the
 * floating widget (small). Decorative — the accessible name lives on the
 * button/dialog that contains it.
 *
 * @param {NaraAvatarProps} props
 */
export default function NaraAvatar({ className = '' }) {
  return (
    <span
      className={'block overflow-hidden rounded-full bg-zinc-900 ' + className}
      aria-hidden="true"
    >
      <img
        src={NARA_AVATAR_SRC}
        alt=""
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover object-top"
      />
    </span>
  );
}
