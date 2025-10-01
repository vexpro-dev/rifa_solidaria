/**
 * Mascara o nome mostrando apenas as primeiras letras de cada palavra
 * Ex: "João Silva Santos" -> "J.S.S."
 */
export const maskName = (name: string): string => {
  if (!name) return '';
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + '.')
    .join('');
};

/**
 * Mascara o telefone mostrando apenas os últimos 4 dígitos
 * Ex: "(11) 98765-4321" -> "****4321"
 */
export const maskPhone = (phone: string): string => {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '****';
  return `****${digits.slice(-4)}`;
};
