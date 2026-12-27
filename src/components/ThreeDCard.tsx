import {
  createContext,
  useContext,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ElementType,
  type MouseEvent,
  type ReactNode,
} from 'react';

const MouseEnterContext = createContext<boolean>(false);

interface CardContainerProps {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
}

export function CardContainer({
  children,
  className = '',
  containerClassName = '',
}: CardContainerProps) {
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [isEntered, setIsEntered] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = innerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const { left, top, width, height } = el.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) / 22;
    const y = (e.clientY - top - height / 2) / 22;
    el.style.transform = `rotateY(${x.toFixed(2)}deg) rotateX(${(-y).toFixed(2)}deg)`;
  };

  const handleMouseEnter = () => {
    setIsEntered(true);
  };

  const handleMouseLeave = () => {
    setIsEntered(false);
    if (innerRef.current) {
      innerRef.current.style.transform = 'rotateY(0deg) rotateX(0deg)';
    }
  };

  return (
    <MouseEnterContext.Provider value={isEntered}>
      <div
        className={`perspective-[1000px] ${containerClassName}`}
      >
        <div
          ref={innerRef}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={`relative w-full h-full transition-transform duration-200 ease-out transform-3d will-change-transform motion-reduce:transform-none ${className}`}
        >
          {children}
        </div>
      </div>
    </MouseEnterContext.Provider>
  );
}

interface CardBodyProps {
  children: ReactNode;
  className?: string;
}

export function CardBody({ children, className = '' }: CardBodyProps) {
  return (
    <div className={`w-full h-full transform-3d ${className}`}>
      {children}
    </div>
  );
}

type CardItemProps<T extends ElementType = 'div'> = {
  as?: T;
  children: ReactNode;
  className?: string;
  translateX?: number;
  translateY?: number;
  translateZ?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>;

export function CardItem<T extends ElementType = 'div'>({
  as,
  children,
  className = '',
  translateX = 0,
  translateY = 0,
  translateZ = 0,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  style,
  ...rest
}: CardItemProps<T>) {
  const Component = as ?? 'div';
  const isEntered = useContext(MouseEnterContext);

  const transform = isEntered
    ? `translateX(${translateX}px) translateY(${translateY}px) translateZ(${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`
    : 'translateX(0px) translateY(0px) translateZ(0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)';

  return (
    <Component
      className={`transition-transform duration-250 ease-out transform-3d motion-reduce:transform-none ${className}`}
      style={{
        ...style,
        transform,
      }}
      {...rest}
    >
      {children}
    </Component>
  );
}
