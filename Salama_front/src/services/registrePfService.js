import apiService from './apiService.js';

class RegistrePfService {
  // Obtenir toutes les entrées du registre PF
  async getRegistrePf(params = {}) {
    try {
      const response = await apiService.get('/registre-pf', params);
      return response;
    } catch (error) {
      console.error('Erreur lors de la récupération du registre PF:', error);
      throw error;
    }
  }

  // Créer une nouvelle entrée
  async createRegistrePf(data) {
    try {
      const response = await apiService.post('/registre-pf', data);
      return response;
    } catch (error) {
      console.error('Erreur lors de la création de l\'entrée:', error);
      throw error;
    }
  }

  // Obtenir une entrée spécifique
  async getRegistrePfById(id) {
    try {
      const response = await apiService.get(`/registre-pf/${id}`);
      return response;
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'entrée:', error);
      throw error;
    }
  }

  // Mettre à jour une entrée
  async updateRegistrePf(id, data) {
    try {
      const response = await apiService.put(`/registre-pf/${id}`, data);
      return response;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'entrée:', error);
      throw error;
    }
  }

  // Supprimer une entrée
  async deleteRegistrePf(id) {
    try {
      const response = await apiService.delete(`/registre-pf/${id}`);
      return response;
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'entrée:', error);
      throw error;
    }
  }

  // Obtenir les statistiques
  async getStatistiques() {
    try {
      // Essayer d'abord l'endpoint original, puis fallback sur le endpoint simplifié
      try {
        const response = await apiService.get('/registre-pf/statistiques');
        return response;
      } catch (error) {
        console.warn('Endpoint original échoué, utilisation du endpoint simplifié');
        const response = await apiService.get('/registre-pf-stats-simple');
        return response;
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      throw error;
    }
  }

  // Obtenir les alertes RDV
  async getAlertes() {
    try {
      // Essayer d'abord l'endpoint original, puis fallback sur le endpoint simplifié
      try {
        const response = await apiService.get('/registre-pf/alertes');
        return response;
      } catch (error) {
        console.warn('Endpoint original échoué, utilisation du endpoint simplifié');
        const response = await apiService.get('/registre-pf-alertes-simple');
        return response;
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des alertes:', error);
      throw error;
    }
  }

  // Exporter les données
  async exportData(params = {}) {
    try {
      // Essayer d'abord l'endpoint original, puis fallback sur le endpoint simplifié
      try {
        const response = await apiService.get('/registre-pf/export', params);
        return response;
      } catch (error) {
        console.warn('Endpoint original échoué, utilisation du endpoint simplifié');
        const response = await apiService.get('/registre-pf-export-simple', params);
        return response;
      }
    } catch (error) {
      console.error('Erreur lors de l\'export des données:', error);
      throw error;
    }
  }

  // Formater les données pour l'export CSV
  formatDataForCSV(data) {
    if (!data || !Array.isArray(data)) return '';

    const headers = [
      'Date Registre',
      'Nom et Prénom',
      'Âge',
      'ADD / Tel / Prof',
      'Produit / DDR',
      'DDR %',
      'RDV'
    ];

    const csvContent = [
      headers.join(','),
      ...data.map(row => [
        `"${row['Date Registre'] || ''}"`,
        `"${row['Nom et Prénom'] || ''}"`,
        `"${row['Âge'] || ''}"`,
        `"${row['ADD / Tel / Prof'] || ''}"`,
        `"${row['Produit / DDR'] || ''}"`,
        `"${row['DDR %'] || ''}"`,
        `"${row['RDV'] || ''}"`
      ].join(','))
    ].join('\n');

    return csvContent;
  }

  // Télécharger le fichier CSV
  downloadCSV(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export default new RegistrePfService();
