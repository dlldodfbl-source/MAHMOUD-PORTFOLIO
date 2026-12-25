
import { useEffect } from "react";
import "../styles/ViewportActivity.css";

const SELECTOR = [
  ".hero",
  ".service-card",
  ".journey-opening",
  ".journey-year",
  ".journey-progress",
  ".site-footer",
  ".contact-page",
  ".chat-profile",
].join(", ");

export default function ViewportActivity({ children }) {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const targets = [...document.querySelectorAll(SELECTOR)]
      .filter(node => !node.parentElement?.closest(SELECTOR));

    const visible = new Set();

    const sync = node => {
      const suspended = document.hidden || !visible.has(node);

      node.classList.toggle("motion-suspended", suspended);
    };

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            visible.add(entry.target);
          } else {
            visible.delete(entry.target);
          }

          sync(entry.target);
        });
      },
      {
        rootMargin: "0px",
        threshold: 0,
      }
    );

    targets.forEach(node => {
      node.classList.add("motion-suspended");
      observer.observe(node);
    });

    const onVisibility = () => targets.forEach(sync);

    document.addEventListener(
      "visibilitychange",
      onVisibility
    );

    return () => {
      observer.disconnect();

      document.removeEventListener(
        "visibilitychange",
        onVisibility
      );

      targets.forEach(node =>
        node.classList.remove("motion-suspended")
      );
    };
  }, []);

  return children;
}
