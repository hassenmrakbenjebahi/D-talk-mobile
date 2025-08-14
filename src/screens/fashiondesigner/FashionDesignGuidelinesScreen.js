import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';

const FashionDesignGuidelinesScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Fashion Design Submission Guidelines:</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Introduction Section */}
        <View style={styles.section}>
          <Text style={styles.paragraph}>
            Welcome to the D-Talk Fashion Design Submission Guidelines. Please read the instructions below carefully to ensure your submission meets our requirements.
          </Text>
          
          <Text style={styles.paragraph}>
            These guidelines are in place to help our production team and the brand get all the necessary details for your design.
          </Text>

          <View style={styles.infoBox}>
            <Text style={styles.infoBoxText}>
              All new or edited fashion designs are first submitted for D-Talk Admin approval. Upon approval, your design will be published; if rejected, you'll be notified. Once the brand makes a purchase of your approved design, you earn revenue.
            </Text>
          </View>

          <View style={styles.warningBox}>
            <Text style={styles.warningBoxText}>
              Remember, we are accepting only basic tops (such as T-shirts, hoodies, and sweaters...) without any pre-applied designs. This allows space for the brand to add its own customization later.
            </Text>
          </View>
        </View>

        {/* Allowed Product Types Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Allowed Product Types:</Text>
          
          <View style={styles.checkItem}>
            <MaterialIcons name="check-circle" size={24} color="#4CAF50" />
            <View style={styles.checkItemContent}>
              <Text style={styles.checkItemTitle}>Only Tops & Basics:</Text>
              <Text style={styles.checkItemText}>We are accepting only basic tops like T-shirts, hoodies, and sweaters.</Text>
            </View>
          </View>

          <View style={styles.checkItem}>
            <MaterialIcons name="check-circle" size={24} color="#4CAF50" />
            <View style={styles.checkItemContent}>
              <Text style={styles.checkItemTitle}>Customization Space:</Text>
              <Text style={styles.checkItemText}>The designs should be clean (without any pre-added prints or patterns) so the brand can later customize them.</Text>
            </View>
          </View>

          <View style={styles.imageGrid}>
            <View style={styles.imageRow}>
              <View style={styles.imageContainer}>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign1.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
                <View style={styles.checkOverlay}>
                  <MaterialIcons name="check-circle" size={32} color="#4CAF50" />
                </View>
              </View>
              <View style={styles.imageContainer}>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign2.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
                <View style={styles.checkOverlay}>
                  <MaterialIcons name="check-circle" size={32} color="#4CAF50" />
                </View>
              </View>
            </View>
            <View style={styles.imageRow}>
              <View style={styles.imageContainer}>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign3.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
                <View style={styles.checkOverlay}>
                  <MaterialIcons name="check-circle" size={32} color="#4CAF50" />
                </View>
              </View>
              <View style={styles.imageContainer}>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign4.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
                <View style={styles.checkOverlay}>
                  <MaterialIcons name="check-circle" size={32} color="#4CAF50" />
                </View>
              </View>
            </View>
            <View style={styles.imageRow}>
              <View style={styles.imageContainer}>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign5.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
                <View style={styles.checkOverlay}>
                  <MaterialIcons name="check-circle" size={32} color="#4CAF50" />
                </View>
              </View>
              <View style={styles.imageContainer}>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign6.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
                <View style={styles.checkOverlay}>
                  <MaterialIcons name="check-circle" size={32} color="#4CAF50" />
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Imaging Requirements Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Imaging Requirements</Text>
          
          <Text style={styles.paragraph}>
            For each design item, you should provide 6 clear images taken from different angles (Example):
          </Text>

          <View style={styles.imageGrid}>
            <View style={styles.imageRow}>
              <View style={styles.imageContainer}>
                <Text style={styles.imageLabel}>Front view</Text>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign1.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.imageContainer}>
                <Text style={styles.imageLabel}>Back view</Text>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign2.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
              </View>
            </View>
            <View style={styles.imageRow}>
              <View style={styles.imageContainer}>
                <Text style={styles.imageLabel}>Left view</Text>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign3.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.imageContainer}>
                <Text style={styles.imageLabel}>Right view</Text>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign4.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
              </View>
            </View>
            <View style={styles.imageRow}>
              <View style={styles.imageContainer}>
                <Text style={styles.imageLabel}>Close-up 1</Text>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign5.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.imageContainer}>
                <Text style={styles.imageLabel}>Close-up 2</Text>
                <Image 
                  source={require('../../../assets/images/styles/guideline/img-fashdesign6.png')} 
                  style={styles.guidelineImage}
                  resizeMode="contain"
                />
              </View>
            </View>
          </View>

                     <Text style={styles.paragraph}>
             Detailed shots focusing on the material, stitching, or special features.
           </Text>
         </View>

         {/* Fabric and Material Specifications Section */}
         <View style={styles.section}>
           <Text style={styles.sectionTitle}>3. Fabric and Material Specifications</Text>
           
           {/* Printable Fabrics Only */}
           <View style={styles.fabricHeader}>
             <MaterialIcons name="check-circle" size={24} color="#4CAF50" />
             <Text style={styles.fabricHeaderText}>Printable Fabrics Only:</Text>
           </View>

           <View style={styles.fabricList}>
             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: 100% Cotton</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                 <Text style={styles.recommendationText}>Use</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 Offers excellent print quality (especially for direct-to-garment printing). Look for combed ringspun or pre-shrunk varieties for best results.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Combed Ringspun Cotton</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                 <Text style={styles.recommendationText}>Use</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 Softer with smoother texture, ideal for vibrant prints.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Cotton-Polyester Blends</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                 <Text style={styles.recommendationText}>Use</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 A balanced mix that improves durability. Common ratios include 50/50 and 60/40; double-check the blend to ensure it meets your printing method's needs.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: 100% Polyester</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                 <Text style={styles.recommendationText}>Use</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 Works best with dye sublimation printing as the polyester fibers accept sublimation inks very well.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: French Terry</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                 <Text style={styles.recommendationText}>Use</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 Often used in casual wear: good balance of comfort and durability.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Fleece (e.g., Polar Fleece)</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                 <Text style={styles.recommendationText}>Use</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 Can yield quality prints if properly pre-treated: note that the thicker material may require special ink or equipment adjustments.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Rayon / Viscose, Linen, Bamboo, Modal</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                 <Text style={styles.recommendationText}>Use</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 These natural fibers can work well but may need special preparation or treatment to optimize ink absorption and color vibrancy.
               </Text>
             </View>
           </View>

           {/* Avoid Certain Fabrics */}
           <View style={styles.avoidHeader}>
             <MaterialIcons name="cancel" size={24} color="#f44336" />
             <Text style={styles.avoidHeaderText}>Avoid Certain Fabrics:</Text>
           </View>

           <View style={styles.fabricList}>
             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Acrylic</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="cancel" size={20} color="#f44336" />
                 <Text style={styles.avoidText}>Avoid</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 Generally not suitable for regular printing methods due to its synthetic composition.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Leather & Suede</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="cancel" size={20} color="#f44336" />
                 <Text style={styles.avoidText}>Avoid</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 These materials have low ink absorption and may not yield the crisp, detailed results needed for apparel designs.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Velvet</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="cancel" size={20} color="#f44336" />
                 <Text style={styles.avoidText}>Avoid</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 While soft and luxurious, velvet's texture makes it difficult to print clear and detailed designs.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Silk</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="cancel" size={20} color="#f44336" />
                 <Text style={styles.avoidText}>Avoid</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 Requires specialized inks and techniques; not recommended for standard print-on-demand production.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Nylon (Pure)</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="cancel" size={20} color="#f44336" />
                 <Text style={styles.avoidText}>Avoid</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 Its smooth and non-porous nature can lead to poor ink adhesion.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Spandex / Lycra (Pure)</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="cancel" size={20} color="#f44336" />
                 <Text style={styles.avoidText}>Avoid</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 Not suitable on its own for printing, though a small percentage in a blend for stretch can be acceptable if not predominant.
               </Text>
             </View>

             <View style={styles.fabricItem}>
               <Text style={styles.fabricType}>Fabric Type: Delicate Fabrics (Chiffon, Organza, Tulle)</Text>
               <View style={styles.fabricRecommendation}>
                 <MaterialIcons name="cancel" size={20} color="#f44336" />
                 <Text style={styles.avoidText}>Avoid</Text>
               </View>
               <Text style={styles.fabricNotes}>
                 These lightweight, transparent materials are too delicate and inconsistent for typical printing processes.
               </Text>
             </View>
           </View>
         </View>

         {/* Color Section */}
         <View style={styles.section}>
           <Text style={styles.sectionTitle}>4. Color</Text>
           
           <View style={styles.colorRequirements}>
             <View style={styles.colorItem}>
               <MaterialIcons name="color-lens" size={20} color="#2196F3" />
               <View style={styles.colorItemContent}>
                 <Text style={styles.colorItemTitle}>Fashion design available color:</Text>
                 <Text style={styles.colorItemText}>Upload the images that shows the item in that specific color.</Text>
               </View>
             </View>

             <View style={styles.colorItem}>
               <MaterialIcons name="code" size={20} color="#2196F3" />
               <View style={styles.colorItemContent}>
                 <Text style={styles.colorItemTitle}>Color Code:</Text>
                 <Text style={styles.colorItemText}>The specific code (HEX code example: #121212) for accuracy.</Text>
               </View>
             </View>

             <View style={styles.colorItem}>
               <MaterialIcons name="label" size={20} color="#2196F3" />
               <View style={styles.colorItemContent}>
                 <Text style={styles.colorItemTitle}>Color Name:</Text>
                 <Text style={styles.colorItemText}>Clearly label the color name (Black, White, Pink, Red...).</Text>
               </View>
             </View>
           </View>

           <View style={styles.colorNoteBox}>
             <Text style={styles.colorNoteText}>
               Be sure to fill in all the available color details for the best results for both the production team and the brand.
             </Text>
           </View>
         </View>

         {/* Original 3D File Section */}
         <View style={styles.section}>
           <Text style={styles.sectionTitle}>5. Original 3D file:</Text>
           
           <Text style={styles.paragraph}>
             Upload the original 3D file of your item. This file will assist with production and further customization.
           </Text>

           <View style={styles.imageGrid}>
             <View style={styles.imageRow}>
               <View style={styles.imageContainer}>
                 <Text style={styles.imageLabel}>Front view</Text>
                 <Image 
                   source={require('../../../assets/images/styles/guideline/img-fashdesign1.png')} 
                   style={styles.guidelineImage}
                   resizeMode="contain"
                 />
               </View>
               <View style={styles.imageContainer}>
                 <Text style={styles.imageLabel}>Back view</Text>
                 <Image 
                   source={require('../../../assets/images/styles/guideline/img-fashdesign2.png')} 
                   style={styles.guidelineImage}
                   resizeMode="contain"
                 />
               </View>
             </View>
           </View>
         </View>

         {/* Fashion Design Tech Pack Upload Section */}
         <View style={styles.section}>
           <Text style={styles.sectionTitle}>6. Fashion Design Tech Pack Upload:</Text>
           
           <Text style={styles.paragraph}>
             Your tech pack is a critical document that bridges your design vision with production. It must contain details about your design to help manufacturers understand your requirements precisely.
           </Text>

           <View style={styles.techPackNoteBox}>
             <Text style={styles.techPackNoteText}>*Upload the file in PDF Format</Text>
           </View>

           {/* Technical Sketches & Illustrations */}
           <View style={styles.techPackSubsection}>
             <Text style={styles.techPackSubtitle}>1. Technical Sketches & Illustrations:</Text>
             
             <View style={styles.techPackItem}>
               <Text style={styles.techPackItemTitle}>Detailed Drawings:</Text>
               <Text style={styles.techPackItemText}>
                 Incorporate sketches or technical illustrations of the design. Include both flat sketches and any perspective views that highlight design features.
               </Text>
             </View>

             <View style={styles.techPackItem}>
               <Text style={styles.techPackItemTitle}>Annotation of Key Elements:</Text>
               <Text style={styles.techPackItemText}>
                 Label important details (e.g., neckline, seams, pockets) on the sketches to avoid any ambiguity.
               </Text>
             </View>
           </View>

           {/* Measurements and Sizing */}
           <View style={styles.techPackSubsection}>
             <Text style={styles.techPackSubtitle}>2. Measurements and Sizing:</Text>
             
             <View style={styles.techPackItem}>
               <Text style={styles.techPackItemTitle}>Measurement Charts:</Text>
               <Text style={styles.techPackItemText}>
                 Provide detailed measurement charts for all available sizes (e.g., S, M, L, XL). Include key measurements such as bust, waist, shoulder width, sleeve length, etc.
               </Text>
             </View>

             <View style={styles.techPackItem}>
               <Text style={styles.techPackItemTitle}>Fit Specifications:</Text>
               <Text style={styles.techPackItemText}>
                 Clearly describe the desired fit (e.g. relaxed, fitted, oversized) and any grading rules across sizes.
               </Text>
             </View>
           </View>

           {/* Construction & Production Details */}
           <View style={styles.techPackSubsection}>
             <Text style={styles.techPackSubtitle}>3. Construction & Production Details:</Text>
             
             <View style={styles.techPackItem}>
               <Text style={styles.techPackItemTitle}>Cutting & Seam Instructions:</Text>
               <Text style={styles.techPackItemText}>
                 Offer detailed insights into how the garment should be cut, assembled, and stitched. Include seam types, finish techniques, and other assembly instructions.
               </Text>
             </View>

             <View style={styles.techPackItem}>
               <Text style={styles.techPackItemTitle}>Special Treatments:</Text>
               <Text style={styles.techPackItemText}>
                 Mention any additional treatment requirements, such as pre-washing, special printing zones, or adhesive applications.
               </Text>
             </View>

             <View style={styles.techPackItem}>
               <Text style={styles.techPackItemTitle}>Labels & Packaging:</Text>
               <Text style={styles.techPackItemText}>
                 Indicate where brand labels, care labels, or size tags should be placed, along with relevant packaging details.
               </Text>
             </View>
           </View>

           {/* Fabric & Material Specifications */}
           <View style={styles.techPackSubsection}>
             <Text style={styles.techPackSubtitle}>4. Fabric & Material Specifications:</Text>
             
             <View style={styles.techPackItem}>
               <Text style={styles.techPackItemTitle}>Primary Fabric Details:</Text>
               <Text style={styles.techPackItemText}>
                 Specify the fabric type (e.g., 100% cotton, cotton-polyester blend) and include the fabric's key properties (e.g., weight, weave).
               </Text>
             </View>

             <View style={styles.techPackItem}>
               <Text style={styles.techPackItemTitle}>Alternative Options:</Text>
               <Text style={styles.techPackItemText}>
                 List any applicable substitute materials or secondary fabrics that can be used.
               </Text>
             </View>

             <View style={styles.techPackItem}>
               <Text style={styles.techPackItemTitle}>Color Details:</Text>
               <Text style={styles.techPackItemText}>
                 For each fabric, list the available colors along with color codes, names, and, if possible, swatch images.
               </Text>
             </View>
           </View>

           {/* Example Images */}
           <View style={styles.imageGrid}>
             <View style={styles.imageRow}>
                                <View style={styles.imageContainer}>
                   <Text style={styles.imageLabel}>Pattern Pieces</Text>
                   <Image 
                     source={require('../../../assets/images/styles/guideline/techpack1.jpg')} 
                     style={styles.guidelineImage}
                     resizeMode="contain"
                   />
                 </View>
               <View style={styles.imageContainer}>
                 <Text style={styles.imageLabel}>POM Chart</Text>
                 <Image 
                   source={require('../../../assets/images/styles/guideline/tech-pack2.png')} 
                   style={styles.guidelineImage}
                   resizeMode="contain"
                 />
               </View>
             </View>
             <View style={styles.imageRow}>
               <View style={styles.imageContainer}>
                 <Text style={styles.imageLabel}>Construction Details</Text>
                 <Image 
                   source={require('../../../assets/images/styles/guideline/tech-pack3.jpg')} 
                   style={styles.guidelineImage}
                   resizeMode="contain"
                 />
               </View>
             </View>
           </View>
         </View>
       </ScrollView>
     </SafeAreaView>
   );
 };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  headerRight: {
    width: 34,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginVertical: 10,
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  paragraph: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 12,
  },
  infoBox: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  infoBoxText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  warningBox: {
    backgroundColor: '#ffebee',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  warningBoxText: {
    fontSize: 14,
    color: '#d32f2f',
    lineHeight: 20,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  checkItemContent: {
    flex: 1,
    marginLeft: 12,
  },
  checkItemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  checkItemText: {
    fontSize: 14,
    color: '#4CAF50',
    lineHeight: 20,
  },
  imageGrid: {
    marginTop: 16,
  },
  imageRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  imageContainer: {
    flex: 1,
    position: 'relative',
  },
  guidelineImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },
  imageLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
     checkOverlay: {
     position: 'absolute',
     top: 8,
     right: 8,
     backgroundColor: 'rgba(255, 255, 255, 0.9)',
     borderRadius: 16,
   },
   fabricHeader: {
     flexDirection: 'row',
     alignItems: 'center',
     marginBottom: 16,
   },
   fabricHeaderText: {
     fontSize: 16,
     fontWeight: 'bold',
     color: '#4CAF50',
     marginLeft: 8,
   },
   avoidHeader: {
     flexDirection: 'row',
     alignItems: 'center',
     marginTop: 24,
     marginBottom: 16,
   },
   avoidHeaderText: {
     fontSize: 16,
     fontWeight: 'bold',
     color: '#f44336',
     marginLeft: 8,
   },
   fabricList: {
     marginBottom: 16,
   },
   fabricItem: {
     marginBottom: 16,
     paddingBottom: 16,
     borderBottomWidth: 1,
     borderBottomColor: '#e0e0e0',
   },
   fabricType: {
     fontSize: 14,
     fontWeight: 'bold',
     color: '#333',
     marginBottom: 8,
   },
   fabricRecommendation: {
     flexDirection: 'row',
     alignItems: 'center',
     marginBottom: 8,
   },
   recommendationText: {
     fontSize: 14,
     color: '#4CAF50',
     fontWeight: 'bold',
     marginLeft: 6,
   },
   avoidText: {
     fontSize: 14,
     color: '#f44336',
     fontWeight: 'bold',
     marginLeft: 6,
   },
   fabricNotes: {
     fontSize: 13,
     color: '#666',
     lineHeight: 18,
   },
   colorRequirements: {
     marginBottom: 16,
   },
   colorItem: {
     flexDirection: 'row',
     alignItems: 'flex-start',
     marginBottom: 16,
   },
   colorItemContent: {
     flex: 1,
     marginLeft: 12,
   },
   colorItemTitle: {
     fontSize: 14,
     fontWeight: 'bold',
     color: '#2196F3',
     marginBottom: 4,
   },
   colorItemText: {
     fontSize: 14,
     color: '#333',
     lineHeight: 20,
   },
   colorNoteBox: {
     backgroundColor: '#fff3cd',
     padding: 16,
     borderRadius: 8,
     borderWidth: 1,
     borderColor: '#ffeaa7',
   },
   colorNoteText: {
     fontSize: 14,
     color: '#856404',
     lineHeight: 20,
     fontStyle: 'italic',
   },
   techPackNoteBox: {
     backgroundColor: '#fff3cd',
     padding: 16,
     borderRadius: 8,
     borderWidth: 1,
     borderColor: '#ffeaa7',
     marginBottom: 20,
   },
   techPackNoteText: {
     fontSize: 14,
     color: '#856404',
     lineHeight: 20,
     fontWeight: 'bold',
   },
   techPackSubsection: {
     marginBottom: 24,
   },
   techPackSubtitle: {
     fontSize: 16,
     fontWeight: 'bold',
     color: '#333',
     marginBottom: 12,
   },
   techPackItem: {
     marginBottom: 16,
   },
   techPackItemTitle: {
     fontSize: 14,
     fontWeight: 'bold',
     color: '#2196F3',
     marginBottom: 6,
   },
   techPackItemText: {
     fontSize: 14,
     color: '#333',
     lineHeight: 20,
   },
 });

export default FashionDesignGuidelinesScreen;
