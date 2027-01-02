/**
 * Webhook do Stripe — compatibilidade.
 *
 * Re-exporta o handler principal implementado em
 * @/app/api/stripe/webhook/route.ts, que é o caminho configurado no
 * Dashboard do Stripe (https://numi-br.vercel.app/api/stripe/webhook).
 */

export { POST, runtime } from "@/app/api/stripe/webhook/route";
