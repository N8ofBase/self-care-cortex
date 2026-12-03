import type { Avatar } from '../lib/avatars'

/** Shows an avatar as its emoji, or as a drawn image when no emoji exists. */
export default function AvatarIcon({ avatar, className }: { avatar: Avatar; className?: string }) {
  return avatar.img
    ? <img src={avatar.img} alt="" className={`${className ?? ''} avatar-img`} />
    : <span className={className} aria-hidden="true">{avatar.icon}</span>
}
