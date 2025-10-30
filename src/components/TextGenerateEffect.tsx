import { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { cn } from "@/lib/utils";

export const TextGenerateEffect = ({
  words,
  className,
  filter = true,
  duration = 0.5
}) => {
  const controls = useAnimation();
  let wordsArray = words.split(" ");

  useEffect(() => {
    controls.start(i => ({
      opacity: 1,
      filter: filter ? "blur(0px)" : "none",
      transition: {
        duration: duration,
        delay: i * 0.2,
      }
    }));
  }, [controls, filter, duration, words]);

  return (
    <div className={cn("font-bold", className)}>
      <div className="mt-4">
        <div className="dark:text-white text-black text-2xl leading-snug tracking-wide">
          {wordsArray.map((word, idx) => (
            <motion.span
              key={word + idx}
              custom={idx}
              initial={{ opacity: 0, filter: filter ? "blur(10px)" : "none" }}
              animate={controls}
              className="dark:text-white text-black"
              style={{
                display: "inline-block",
                marginRight: "0.25em"
              }}
            >
              {word}
            </motion.span>
          ))}
        </div>
      </div>
    </div>
  );
}; 