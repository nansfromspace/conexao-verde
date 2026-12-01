import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { Firestore, collection, doc, getDocs, query, where, updateDoc, arrayRemove } from '@angular/fire/firestore';
import { TopNavComponent } from '../shared/top-nav/top-nav.component';
import { BottomNavComponent } from '../shared/bottom-nav/bottom-nav.component';

@Component({
  selector: 'app-tela-meus-projetos',
  standalone: true,
  imports: [CommonModule, RouterModule, TopNavComponent, BottomNavComponent],
  templateUrl: './tela-meus-projetos.component.html',
  styleUrls: ['../tela-de-favoritos/tela-de-favoritos.component.css', './tela-meus-projetos.component.css']
})
export class TelaMeusProjetosComponent implements OnInit {
  private auth: Auth = inject(Auth);
  private firestore: Firestore = inject(Firestore);

  projetosConfirmados: any[] = [];
  carregando = true;
  usuarioLogado = false;
  erroAoCarregar = false;

  async ngOnInit() {
    await this.auth.authStateReady();
    const user = this.auth.currentUser;

    if (!user) {
      this.carregando = false;
      return;
    }

    this.usuarioLogado = true;
    await this.carregarParticipacoes(user.uid);
  }

  async carregarParticipacoes(userId: string) {
    try {
      const participacoesRef = collection(this.firestore, 'participacoes');
      const participacoes = await getDocs(query(participacoesRef, where('usuarios', 'array-contains', userId)));
      const idsConfirmados = participacoes.docs.map(docSnap => docSnap.id);

      if (idsConfirmados.length > 0) {
        const snapshot = await getDocs(collection(this.firestore, 'ongs'));

        snapshot.forEach((docSnap) => {
          const ongData = docSnap.data();

          ongData['atividades'].forEach((atividade: any, index: number) => {
            const projetoId = `${docSnap.id}_${index}`;

            if (idsConfirmados.includes(projetoId)) {
              this.projetosConfirmados.push({
                id: projetoId,
                nome: atividade.nome,
                endereco: atividade.local,
                horario: atividade.horario,
                nomeOng: ongData['nome'],
                tipo: atividade.tipo?.toLowerCase() || 'outros'
              });
            }
          });
        });
      }
    } catch (error) {
      console.error('Erro ao carregar participações:', error);
      this.erroAoCarregar = true;
    } finally {
      this.carregando = false;
    }
  }

  async cancelarParticipacao(projetoId: string) {
    const user = this.auth.currentUser;
    if (!user) return;

    try {
      const docRef = doc(this.firestore, 'participacoes', projetoId);
      await updateDoc(docRef, { usuarios: arrayRemove(user.uid) });
      this.projetosConfirmados = this.projetosConfirmados.filter(p => p.id !== projetoId);
    } catch (error) {
      console.error('Erro ao cancelar participação:', error);
      alert('Erro ao cancelar participação. Tente novamente.');
    }
  }
}
