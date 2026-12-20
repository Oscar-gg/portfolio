import { FiGithub, FiLinkedin, FiMail } from "react-icons/fi";

import { contact } from "~/data/typed/objects";
import { cn } from "~/utils/utils";
import { pillLinkStyle } from "../pillLink";

const links = [
  { name: "GitHub", href: contact.github, Icon: FiGithub },
  { name: "LinkedIn", href: contact.linkedin, Icon: FiLinkedin },
  { name: "Email", href: `mailto:${contact.email}`, Icon: FiMail },
];

export const ContactList = () => (
  <div className="flex flex-row flex-wrap items-center justify-center gap-2 sm:gap-3.5">
    {links.map(({ name, href, Icon }) => (
      <a
        key={name}
        href={href}
        target="_blank"
        // Narrower on phones, so the three fit in one row
        className={cn(
          pillLinkStyle,
          "max-sm:gap-x-1.5 max-sm:px-3 max-sm:text-sm",
        )}
      >
        <Icon aria-hidden className="h-4 w-4" />
        {name}
      </a>
    ))}
  </div>
);
