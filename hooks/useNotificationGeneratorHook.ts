// hooks/useNotificationGenerator.ts
import { useEffect, useRef, useState } from "react";
import * as NotificationService from "../services/NotificationService";

const RANDOM_NAMES = [
  "VMOR COMERCIAL LTDA",
  "Payway Consultoria e Serviços Ltda",
  "Machado de S",
  "Silva Comércio",
  "Oliveira & Filhos",
  "Santos Empreendimentos",
  "Costa Serviços",
  "Almeida Ltda",
  "Ferreira Comércio",
  "Rodrigues & Cia",
  "Pereira Negócios",
  "Carvalho Ltda",
  "Souza Empreendimentos",
  "Lima & Associados",
  "Gomes Serviços",
  "Martins Comércio",
  "Ribeiro Ltda",
  "Barbosa & Filhos",
  "Fernandes Negócios",
  "Rocha Serviços",
];

function getRandomAmount(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function formatCurrency(value: number): string {
  if (isNaN(value)) return "R$ 0,00";
  return `R$ ${value.toFixed(2).replace(".", ",")}`;
}

export function useNotificationGeneratorHook() {
  const [config, setConfig] = useState({ min: "", max: "", interval: "" });
  const [isRunning, setIsRunning] = useState(false);
  const [count, setCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    NotificationService.setupNotifications();
    NotificationService.requestPermissions();

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const start = () => {
    if (!config.min || !config.max || !config.interval) return;

    const minValue = parseFloat(config.min.replace(",", "."));
    const maxValue = parseFloat(config.max.replace(",", "."));

    if (
      isNaN(minValue) ||
      isNaN(maxValue) ||
      minValue <= 0 ||
      maxValue <= 0 ||
      minValue >= maxValue
    ) {
      return;
    }

    setIsRunning(true);
    setCount(0);

    const randomName =
      RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
    const randomValue = getRandomAmount(minValue, maxValue);
    const formattedAmount = formatCurrency(randomValue);

    NotificationService.sendImmediateNotification(
      "Transferência recebida",
      `Você recebeu uma transferência de ${formattedAmount} de ${randomName}`
    );
    setCount(1);

    timerRef.current = setInterval(async () => {
      const randomName =
        RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
      const randomValue = getRandomAmount(minValue, maxValue);
      const formattedAmount = formatCurrency(randomValue);

      await NotificationService.sendImmediateNotification(
        "Transferência recebida",
        `Você recebeu uma transferência de ${formattedAmount} de ${randomName}`
      );

      setCount((c) => c + 1);
    }, Number(config.interval) * 1000);
  };

  const stop = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRunning(false);
  };

  return {
    config,
    setConfig,
    isRunning,
    count,
    start,
    stop,
  };
}
