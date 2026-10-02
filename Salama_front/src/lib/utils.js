import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Fusion des classes TailwindCSS
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Formatage des dates en français
export function formatDate(date, options = {}) {
  if (!date) return 'N/A';
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return date.toString();
    
    const defaultOptions = {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      ...options
    };
    
    return d.toLocaleDateString('fr-FR', defaultOptions);
  } catch (e) {
    return date.toString();
  }
}

// Formatage des heures
export function formatTime(time) {
  if (!time) return '--:--';
  
  // Si c'est déjà une chaîne au format HH:MM:SS ou HH:MM, retourner directement
  if (typeof time === 'string' && time.match(/^\d{2}:\d{2}(:\d{2})?$/)) {
    return time.substring(0, 5);
  }
  
  try {
    const d = new Date(time);
    if (isNaN(d.getTime())) return time.toString();
    
    return d.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return time.toString();
  }
}

// Formatage des dates et heures
export function formatDateTime(date, options = {}) {
  if (!date) return 'N/A';
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return date.toString();
    
    const defaultOptions = {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      ...options
    };
    
    return d.toLocaleDateString('fr-FR', defaultOptions);
  } catch (e) {
    return date.toString();
  }
}

// Formatage des montants en Ariary
export function formatCurrency(amount, currency = 'Ar') {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'MGA',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount).replace('MGA', currency);
}

/**
 * Met la première lettre de chaque mot en majuscule (insensible aux accents).
 * Ex: "élodie andrian" -> "Élodie Andrian"
 */
export function capitalizeWords(value) {
  if (!value || typeof value !== 'string') return value ?? '';
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/(^|[\s'’-])(\p{L})/gu, (_, sep, letter) => sep + letter.toLocaleUpperCase('fr-FR'));
}

/**
 * Compose un nom de personne à partir de plusieurs champs possibles
 * (prénom + nom, ou nom complet déjà fourni).
 */
export function formatPersonName(person) {
  if (!person) return '';
  if (typeof person === 'string') return capitalizeWords(person);
  const full = person.nom_complet || person.full_name;
  if (full) return capitalizeWords(full);
  const parts = [person.prenom, person.nom].filter(Boolean);
  return parts.length ? capitalizeWords(parts.join(' ')) : '';
}

// Formatage des nombres
export function formatNumber(number) {
  return new Intl.NumberFormat('fr-FR').format(number);
}

// Calcul de l'âge à partir de la date de naissance
export function calculateAge(birthDate) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

// Calcul des semaines d'aménorrhée
export function calculateWeeksAmenorrhea(ddr) {
  if (!ddr) return null;
  
  const today = new Date();
  const lastPeriod = new Date(ddr);
  const diffTime = Math.abs(today - lastPeriod);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const weeks = Math.floor(diffDays / 7);
  const days = diffDays % 7;
  
  return { weeks, days, formatted: `${weeks} SA + ${days} jours` };
}

// Calcul de la date présumée d'accouchement
export function calculateDueDate(ddr) {
  if (!ddr) return null;
  
  const lastPeriod = new Date(ddr);
  const dueDate = new Date(lastPeriod);
  dueDate.setDate(dueDate.getDate() + 280); // 40 semaines
  
  return dueDate;
}

// Validation des emails
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validation des numéros de téléphone malgaches
export function isValidPhone(phone) {
  const phoneRegex = /^(\+261|0)?[234]\d{7}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Formatage du téléphone
export function formatPhone(phone) {
  // Supprimer tous les caractères non numériques
  const cleaned = phone.replace(/\D/g, '');
  
  // Ajouter le préfixe si nécessaire
  if (cleaned.length === 9 && cleaned.startsWith('3')) {
    return `+261${cleaned}`;
  }
  
  if (cleaned.length === 10 && cleaned.startsWith('0')) {
    return `+261${cleaned.substring(1)}`;
  }
  
  return phone;
}

// Génération d'un ID unique
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Debounce pour les recherches
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Throttle pour les événements fréquents
export function throttle(func, limit) {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Copier dans le presse-papiers
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Erreur lors de la copie:', err);
    return false;
  }
}

// Télécharger un fichier
export function downloadFile(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

// Obtenir la couleur du statut
export function getStatusColor(status) {
  const colors = {
    'planifié': 'blue',
    'confirmé': 'green',
    'annulé': 'red',
    'effectué': 'gray',
    'en attente': 'orange',
    'payé': 'green',
    'payé et reglé': 'green',
    'terminé': 'green',
    'en cours': 'blue',
    'actif': 'green',
    'inactif': 'red',
    'critique': 'red',
    'normal': 'green',
    'élevé': 'orange',
  };
  
  return colors[status] || 'gray';
}

// Obtenir le libellé du statut
export function getStatusLabel(status) {
  const labels = {
    'planifié': 'Planifié',
    'confirmé': 'Confirmé',
    'annulé': 'Annulé',
    'effectué': 'Effectué',
    'en attente': 'En attente',
    'payé': 'Payé',
    'payé et reglé': 'Payé et réglé',
    'terminé': 'Terminé',
    'en cours': 'En cours',
    'actif': 'Actif',
    'inactif': 'Inactif',
    'critique': 'Critique',
    'normal': 'Normal',
    'élevé': 'Élevé',
  };
  
  return labels[status] || status;
}

// Validation des formulaires
export function validateForm(data, rules) {
  const errors = {};
  
  for (const field in rules) {
    const value = data[field];
    const fieldRules = rules[field];
    
    // Validation requise
    if (fieldRules.required && (!value || value.toString().trim() === '')) {
      errors[field] = `${field} est requis`;
      continue;
    }
    
    // Validation email
    if (fieldRules.email && value && !isValidEmail(value)) {
      errors[field] = 'Email invalide';
    }
    
    // Validation téléphone
    if (fieldRules.phone && value && !isValidPhone(value)) {
      errors[field] = 'Numéro de téléphone invalide';
    }
    
    // Validation longueur minimale
    if (fieldRules.minLength && value && value.length < fieldRules.minLength) {
      errors[field] = `${field} doit contenir au moins ${fieldRules.minLength} caractères`;
    }
    
    // Validation longueur maximale
    if (fieldRules.maxLength && value && value.length > fieldRules.maxLength) {
      errors[field] = `${field} ne doit pas dépasser ${fieldRules.maxLength} caractères`;
    }
    
    // Validation numérique
    if (fieldRules.numeric && value && isNaN(Number(value))) {
      errors[field] = `${field} doit être un nombre`;
    }
    
    // Validation minimum
    if (fieldRules.min && value && Number(value) < fieldRules.min) {
      errors[field] = `${field} doit être supérieur ou égal à ${fieldRules.min}`;
    }
    
    // Validation maximum
    if (fieldRules.max && value && Number(value) > fieldRules.max) {
      errors[field] = `${field} doit être inférieur ou égal à ${fieldRules.max}`;
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

// Pagination
export function paginate(items, page = 1, perPage = 20) {
  const startIndex = (page - 1) * perPage;
  const endIndex = startIndex + perPage;
  
  return {
    items: items.slice(startIndex, endIndex),
    currentPage: page,
    totalPages: Math.ceil(items.length / perPage),
    totalItems: items.length,
    hasNextPage: endIndex < items.length,
    hasPrevPage: page > 1,
  };
}

// Recherche dans un tableau d'objets
export function searchItems(items, searchTerm, fields) {
  if (!searchTerm) return items;
  
  const lowerSearchTerm = searchTerm.toLowerCase();
  
  return items.filter(item => {
    return fields.some(field => {
      const value = item[field];
      return value && value.toString().toLowerCase().includes(lowerSearchTerm);
    });
  });
}

// Filtrer un tableau d'objets
export function filterItems(items, filters) {
  return items.filter(item => {
    return Object.keys(filters).every(key => {
      const filterValue = filters[key];
      const itemValue = item[key];
      
      if (filterValue === '' || filterValue === null || filterValue === undefined) {
        return true;
      }
      
      if (typeof filterValue === 'string') {
        return itemValue && itemValue.toString().toLowerCase().includes(filterValue.toLowerCase());
      }
      
      return itemValue === filterValue;
    });
  });
}

// Trier un tableau d'objets
export function sortItems(items, field, direction = 'asc') {
  return [...items].sort((a, b) => {
    const aValue = a[field];
    const bValue = b[field];
    
    if (aValue === null || aValue === undefined) return 1;
    if (bValue === null || bValue === undefined) return -1;
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return direction === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    if (aValue < bValue) return direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return direction === 'asc' ? 1 : -1;
    return 0;
  });
}

// Export par défaut
export default {
  cn,
  formatDate,
  formatTime,
  formatDateTime,
  formatCurrency,
  formatNumber,
  capitalizeWords,
  formatPersonName,
  calculateAge,
  calculateWeeksAmenorrhea,
  calculateDueDate,
  isValidEmail,
  isValidPhone,
  formatPhone,
  generateId,
  debounce,
  throttle,
  copyToClipboard,
  downloadFile,
  getStatusColor,
  getStatusLabel,
  validateForm,
  paginate,
  searchItems,
  filterItems,
  sortItems,
};
