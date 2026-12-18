import unittest
from comercio import address, compare, in_city, review, tokens
from geo import HW, HD


def point(uid='a', name='Meu Bhar Orla', address='Av. Getúlio Vargas, 58', x=0):
    return dict(id=uid,nome=name,ramo='bar',x=x,z=0,endereco=address,
                cidade='Lagoa Santa',situacao='')


class Comercio(unittest.TestCase):
    def test_numero(self):
        self.assertEqual(address('Av. Acdo. Nilo Figueredo, 2.350 - loja 3'),('NILO FIGUEIREDO',2350))
        self.assertEqual(address('R. Conde Dolabella Portela, 01494'),('DOLABELA PORTELA',1494))
        self.assertEqual(address('Avenida Getúlio Vargas, sala 10'),('',0))
        self.assertEqual(address('Avenida Getúlio Vargas, CEP 33400-000'),('',0))

    def test_outra_loja_no_mesmo_imovel(self):
        p = point()
        r = (4.,3.,tokens('Bar das Águas'),'GETULIO VARGAS',58)
        by_addr = {('GETULIO VARGAS',58):[r]}
        self.assertEqual(review(p,by_addr,{})[0],'só número')
        self.assertEqual(review(point(x=150),by_addr,{})[0],'endereço divergente')
        p['cidade'] = 'Confins'
        self.assertEqual(review(p,by_addr,{})[0],'outra cidade')

    def test_nao_descarta_filiais(self):
        a,b,c = point(),point('b',x=1100),point('c',address='Av. Getúlio Vargas, 6300',x=2100)
        r = (4.,3.,tokens(a['nome']),'GETULIO VARGAS',58)
        compare([a,b,c],{('GETULIO VARGAS',58):[r]},{'BHAR':[r]})
        self.assertEqual(a['cruzamento'],'nome e número')
        self.assertEqual(a['desvio_m'],5.)
        self.assertEqual(a['conferir_duplicata'],['b'])
        self.assertNotIn('conferir_duplicata',c)
        self.assertEqual(c['cruzamento'],'a verificar')

    def test_limite(self):
        self.assertTrue(in_city(-HW,-HD))
        self.assertFalse(in_city(0,HD))
        self.assertFalse(in_city(HW,0))


if __name__=='__main__':
    unittest.main()
