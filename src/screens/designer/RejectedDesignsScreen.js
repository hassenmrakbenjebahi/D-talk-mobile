import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  SafeAreaView,
  Alert 
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants';

const RejectedDesignsScreen = ({ navigation }) => {
  const [rejectedDesigns] = useState([
    {
      id: 1,
      name: 'Bloody Slap',
      image: require('../../../assets/images/designs/bold.png'),
      status: 'Rejected',
      reason: 'Design showcases discriminatory or hate-related content.',
      date: '2024-01-15'
    },
    {
      id: 2,
      name: 'Bloody Slap',
      image: require('../../../assets/images/designs/elegant.png'),
      status: 'Rejected',
      reason: 'Depicts symbols or gestures that could be considered offensive.',
      date: '2024-01-10'
    },
    {
      id: 3,
      name: 'Dark Tentacles',
      image: require('../../../assets/images/designs/grung.png'),
      status: 'Rejected',
      reason: 'Contains inappropriate or violent imagery.',
      date: '2024-01-08'
    },
    {
      id: 4,
      name: 'Silent Scream',
      image: require('../../../assets/images/designs/minimalist.png'),
      status: 'Rejected',
      reason: 'Design violates community guidelines.',
      date: '2024-01-05'
    }
  ]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleLearnMore = () => {
    Alert.alert(
      'Policy Guidelines',
      'Learn about our community guidelines and design policies to ensure your designs comply with our standards.',
      [{ text: 'OK' }]
    );
  };

  const handleDeleteDesign = (designId) => {
    Alert.alert(
      'Delete Design',
      'Are you sure you want to permanently delete this rejected design?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {
          // Handle delete logic here
          console.log('Deleting design:', designId);
        }}
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backButton} onPress={handleBack}>
        <MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT_PRIMARY} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Rejected Designs</Text>
      <View style={styles.placeholder} />
    </View>
  );

  const renderInfoSection = () => (
    <View style={styles.infoSection}>
      <TouchableOpacity style={styles.placeholderLink}>
        <Text style={styles.placeholderText}>
          (Click here if there's no rejected design)
        </Text>
      </TouchableOpacity>
      <Text style={styles.descriptionText}>
        This section displays designs that were rejected by the D-TALK admin team due to policy violations.{' '}
        <Text style={styles.learnMoreLink} onPress={handleLearnMore}>
          Learn more
        </Text>
      </Text>
    </View>
  );

  const renderDesignCard = (design) => (
    <View key={design.id} style={styles.designCard}>
      <View style={styles.imageContainer}>
        <Image source={design.image} style={styles.designImage} />
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => handleDeleteDesign(design.id)}
        >
          <MaterialIcons name="delete" size={16} color={COLORS.WHITE} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.designInfo}>
        <Text style={styles.designName}>{design.name}</Text>
        <Text style={styles.rejectedStatus}>{design.status}</Text>
        <View style={styles.reasonContainer}>
          <MaterialIcons name="warning" size={16} color={COLORS.ERROR} />
          <Text style={styles.rejectionReason}>{design.reason}</Text>
        </View>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="inbox" size={64} color={COLORS.TEXT_LIGHT} />
      <Text style={styles.emptyStateTitle}>No Rejected Designs</Text>
      <Text style={styles.emptyStateText}>
        You don't have any rejected designs at the moment.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      {renderHeader()}
      
      {/* Info Section */}
      {renderInfoSection()}
      
      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {rejectedDesigns.length > 0 ? (
          <View style={styles.designsContainer}>
            {rejectedDesigns.map(renderDesignCard)}
          </View>
        ) : (
          renderEmptyState()
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_PRIMARY,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  placeholder: {
    width: 34,
  },
  infoSection: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_LIGHT,
  },
  placeholderLink: {
    marginBottom: 10,
  },
  placeholderText: {
    fontSize: 14,
    color: COLORS.TEXT_LIGHT,
    fontStyle: 'italic',
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    lineHeight: 20,
  },
  learnMoreLink: {
    color: COLORS.PRIMARY,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  designsContainer: {
    padding: 20,
  },
  designCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: COLORS.BLACK,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    position: 'relative',
  },
  designImage: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    resizeMode: 'cover',
  },
  deleteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  designInfo: {
    padding: 16,
  },
  designName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 8,
  },
  rejectedStatus: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.ERROR,
    marginBottom: 8,
  },
  reasonContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  rejectionReason: {
    fontSize: 14,
    color: COLORS.ERROR,
    marginLeft: 6,
    flex: 1,
    lineHeight: 18,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default RejectedDesignsScreen; 