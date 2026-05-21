package ma.nexshop.util;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import com.itextpdf.text.pdf.draw.LineSeparator;
import ma.nexshop.service.model.Commande;
import ma.nexshop.service.model.LigneCommande;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.format.DateTimeFormatter;

public class PdfUtil {

    private static final Font FONT_TITLE  = new Font(Font.FontFamily.HELVETICA, 20, Font.BOLD,   new BaseColor(15,23,42));
    private static final Font FONT_H2     = new Font(Font.FontFamily.HELVETICA, 13, Font.BOLD,   new BaseColor(30,64,175));
    private static final Font FONT_LABEL  = new Font(Font.FontFamily.HELVETICA, 9,  Font.BOLD,   new BaseColor(71,85,105));
    private static final Font FONT_VALUE  = new Font(Font.FontFamily.HELVETICA, 9,  Font.NORMAL, new BaseColor(15,23,42));
    private static final Font FONT_TH     = new Font(Font.FontFamily.HELVETICA, 9,  Font.BOLD,   BaseColor.WHITE);
    private static final Font FONT_TD     = new Font(Font.FontFamily.HELVETICA, 9,  Font.NORMAL, new BaseColor(15,23,42));
    private static final Font FONT_TOTAL  = new Font(Font.FontFamily.HELVETICA, 11, Font.BOLD,   new BaseColor(15,23,42));
    private static final Font FONT_SMALL  = new Font(Font.FontFamily.HELVETICA, 8,  Font.ITALIC, new BaseColor(100,116,139));
    private static final BaseColor COLOR_PRIMARY = new BaseColor(30,64,175);
    private static final BaseColor COLOR_LIGHT   = new BaseColor(241,245,249);

    public static void generateFacture(HttpServletResponse resp, Commande cmd) throws IOException, DocumentException {
        resp.setContentType("application/pdf");
        resp.setHeader("Content-Disposition",
            "attachment; filename=\"facture-" + cmd.getReference() + ".pdf\"");
        resp.setHeader("Access-Control-Allow-Origin", "*");
        resp.setHeader("Access-Control-Expose-Headers", "Content-Disposition");

        Document doc = new Document(PageSize.A4, 50, 50, 60, 60);
        PdfWriter writer = PdfWriter.getInstance(doc, resp.getOutputStream());
        doc.open();

        // ── Header band ──────────────────────────────────────
        PdfPTable header = new PdfPTable(2);
        header.setWidthPercentage(100);
        header.setWidths(new float[]{60, 40});

        // Logo / company info
        PdfPCell companyCell = new PdfPCell();
        companyCell.setBorder(Rectangle.NO_BORDER);
        companyCell.addElement(new Paragraph("NexShop", FONT_TITLE));
        Font subFont = new Font(Font.FontFamily.HELVETICA, 9, Font.NORMAL, new BaseColor(100,116,139));
        companyCell.addElement(new Paragraph("Plateforme E-Commerce", subFont));
        companyCell.addElement(new Paragraph("contact@nexshop.ma", subFont));
        companyCell.addElement(new Paragraph("Casablanca, Maroc", subFont));
        companyCell.setPaddingBottom(10);
        header.addCell(companyCell);

        // Facture box
        PdfPCell factureCell = new PdfPCell();
        factureCell.setBorder(Rectangle.NO_BORDER);
        factureCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        Font factTitleFont = new Font(Font.FontFamily.HELVETICA, 22, Font.BOLD, COLOR_PRIMARY);
        Paragraph factTitle = new Paragraph("FACTURE", factTitleFont);
        factTitle.setAlignment(Element.ALIGN_RIGHT);
        factureCell.addElement(factTitle);
        Font refFont = new Font(Font.FontFamily.HELVETICA, 11, Font.BOLD, new BaseColor(15,23,42));
        Paragraph refPara = new Paragraph(cmd.getReference(), refFont);
        refPara.setAlignment(Element.ALIGN_RIGHT);
        factureCell.addElement(refPara);
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
        Font dateFont = new Font(Font.FontFamily.HELVETICA, 9, Font.NORMAL, new BaseColor(100,116,139));
        Paragraph datePara = new Paragraph("Date : " + (cmd.getDateCommande() != null ? cmd.getDateCommande().format(fmt) : "—"), dateFont);
        datePara.setAlignment(Element.ALIGN_RIGHT);
        factureCell.addElement(datePara);
        Paragraph statutPara = new Paragraph("Statut : " + cmd.getStatutLabel(), dateFont);
        statutPara.setAlignment(Element.ALIGN_RIGHT);
        factureCell.addElement(statutPara);
        factureCell.setPaddingBottom(10);
        header.addCell(factureCell);
        doc.add(header);

        // ── Separator line ────────────────────────────────────
        LineSeparator ls = new LineSeparator(1.5f, 100, COLOR_PRIMARY, Element.ALIGN_CENTER, -5);
        doc.add(new Chunk(ls));
        doc.add(Chunk.NEWLINE);

        // ── Client info ───────────────────────────────────────
        PdfPTable clientTable = new PdfPTable(2);
        clientTable.setWidthPercentage(100);
        clientTable.setWidths(new float[]{50,50});
        clientTable.setSpacingBefore(10);

        PdfPCell billTo = new PdfPCell();
        billTo.setBorder(Rectangle.NO_BORDER);
        billTo.setBackgroundColor(COLOR_LIGHT);
        billTo.setPadding(12);
        billTo.addElement(new Paragraph("FACTURÉ À", FONT_H2));
        billTo.addElement(new Paragraph(cmd.getClientNom() != null ? cmd.getClientNom() : "—", FONT_VALUE));
        billTo.addElement(new Paragraph(cmd.getClientEmail() != null ? cmd.getClientEmail() : "—", FONT_VALUE));
        if (cmd.getAdresseLivraison() != null && !cmd.getAdresseLivraison().isBlank())
            billTo.addElement(new Paragraph(cmd.getAdresseLivraison(), FONT_VALUE));
        clientTable.addCell(billTo);

        PdfPCell noteCell = new PdfPCell();
        noteCell.setBorder(Rectangle.NO_BORDER);
        noteCell.setPadding(12);
        if (cmd.getNoteClient() != null && !cmd.getNoteClient().isBlank()) {
            noteCell.addElement(new Paragraph("NOTE CLIENT", FONT_H2));
            noteCell.addElement(new Paragraph(cmd.getNoteClient(), FONT_VALUE));
        }
        clientTable.addCell(noteCell);
        doc.add(clientTable);
        doc.add(Chunk.NEWLINE);

        // ── Articles table ────────────────────────────────────
        PdfPTable table = new PdfPTable(5);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{10, 40, 15, 15, 20});
        table.setSpacingBefore(8);

        String[] headers = {"#", "Produit", "Prix unitaire", "Quantité", "Sous-total"};
        for (String h : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(h, FONT_TH));
            cell.setBackgroundColor(COLOR_PRIMARY);
            cell.setPadding(8);
            cell.setHorizontalAlignment(Element.ALIGN_CENTER);
            cell.setBorder(Rectangle.NO_BORDER);
            table.addCell(cell);
        }

        int i = 1;
        for (LigneCommande lc : cmd.getLignes()) {
            BaseColor rowBg = (i % 2 == 0) ? COLOR_LIGHT : BaseColor.WHITE;

            PdfPCell numCell = new PdfPCell(new Phrase(String.valueOf(i), FONT_TD));
            numCell.setBackgroundColor(rowBg); numCell.setPadding(7);
            numCell.setHorizontalAlignment(Element.ALIGN_CENTER); numCell.setBorder(Rectangle.NO_BORDER);
            table.addCell(numCell);

            PdfPCell nomCell = new PdfPCell(new Phrase(lc.getNomProduit(), FONT_TD));
            nomCell.setBackgroundColor(rowBg); nomCell.setPadding(7); nomCell.setBorder(Rectangle.NO_BORDER);
            table.addCell(nomCell);

            PdfPCell puCell = new PdfPCell(new Phrase(String.format("%.2f DH", lc.getPrixUnitaire()), FONT_TD));
            puCell.setBackgroundColor(rowBg); puCell.setPadding(7);
            puCell.setHorizontalAlignment(Element.ALIGN_RIGHT); puCell.setBorder(Rectangle.NO_BORDER);
            table.addCell(puCell);

            PdfPCell qteCell = new PdfPCell(new Phrase(String.valueOf(lc.getQuantite()), FONT_TD));
            qteCell.setBackgroundColor(rowBg); qteCell.setPadding(7);
            qteCell.setHorizontalAlignment(Element.ALIGN_CENTER); qteCell.setBorder(Rectangle.NO_BORDER);
            table.addCell(qteCell);

            PdfPCell stCell = new PdfPCell(new Phrase(String.format("%.2f DH", lc.getSousTotal()), FONT_TD));
            stCell.setBackgroundColor(rowBg); stCell.setPadding(7);
            stCell.setHorizontalAlignment(Element.ALIGN_RIGHT); stCell.setBorder(Rectangle.NO_BORDER);
            table.addCell(stCell);

            i++;
        }
        doc.add(table);

        // ── Total ─────────────────────────────────────────────
        PdfPTable totalTable = new PdfPTable(2);
        totalTable.setWidthPercentage(50);
        totalTable.setHorizontalAlignment(Element.ALIGN_RIGHT);
        totalTable.setSpacingBefore(10);
        totalTable.setWidths(new float[]{50,50});

        PdfPCell totalLabel = new PdfPCell(new Phrase("TOTAL TTC", FONT_TOTAL));
        totalLabel.setBorder(Rectangle.NO_BORDER); totalLabel.setBackgroundColor(COLOR_PRIMARY);
        totalLabel.setPadding(10); totalLabel.setHorizontalAlignment(Element.ALIGN_LEFT);
        Font totalLabelFont = new Font(Font.FontFamily.HELVETICA, 11, Font.BOLD, BaseColor.WHITE);
        totalLabel.setPhrase(new Phrase("TOTAL TTC", totalLabelFont));
        totalTable.addCell(totalLabel);

        Font totalValFont = new Font(Font.FontFamily.HELVETICA, 12, Font.BOLD, BaseColor.WHITE);
        PdfPCell totalVal = new PdfPCell(new Phrase(String.format("%.2f DH", cmd.getTotal()), totalValFont));
        totalVal.setBorder(Rectangle.NO_BORDER); totalVal.setBackgroundColor(COLOR_PRIMARY);
        totalVal.setPadding(10); totalVal.setHorizontalAlignment(Element.ALIGN_RIGHT);
        totalTable.addCell(totalVal);
        doc.add(totalTable);

        // ── Footer ────────────────────────────────────────────
        doc.add(Chunk.NEWLINE);
        doc.add(Chunk.NEWLINE);
        LineSeparator ls2 = new LineSeparator(0.5f, 100, new BaseColor(203,213,225), Element.ALIGN_CENTER, -5);
        doc.add(new Chunk(ls2));
        Paragraph footer = new Paragraph(
            "NexShop — Merci pour votre commande ! Pour toute question : contact@nexshop.ma", FONT_SMALL);
        footer.setAlignment(Element.ALIGN_CENTER);
        footer.setSpacingBefore(8);
        doc.add(footer);

        doc.close();
    }
}
